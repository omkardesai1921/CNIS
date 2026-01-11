// IndexedDB Service for Offline-First Data Storage
// Stores screening data, worker info, and detection results locally

const DB_NAME = 'CNIS_Database';
const DB_VERSION = 1;

let db = null;

// Initialize IndexedDB
export const initDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error('Failed to open IndexedDB');
            reject(request.error);
        };

        request.onsuccess = () => {
            db = request.result;
            console.log('IndexedDB initialized successfully');
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;

            // Store for ASHA workers
            if (!database.objectStoreNames.contains('workers')) {
                const workersStore = database.createObjectStore('workers', { keyPath: 'id', autoIncrement: true });
                workersStore.createIndex('email', 'email', { unique: true });
                workersStore.createIndex('village', 'village', { unique: false });
            }

            // Store for child screenings
            if (!database.objectStoreNames.contains('screenings')) {
                const screeningsStore = database.createObjectStore('screenings', { keyPath: 'id', autoIncrement: true });
                screeningsStore.createIndex('childId', 'childId', { unique: false });
                screeningsStore.createIndex('workerId', 'workerId', { unique: false });
                screeningsStore.createIndex('date', 'date', { unique: false });
                screeningsStore.createIndex('status', 'status', { unique: false });
                screeningsStore.createIndex('synced', 'synced', { unique: false });
            }

            // Store for ML detection results
            if (!database.objectStoreNames.contains('detections')) {
                const detectionsStore = database.createObjectStore('detections', { keyPath: 'id', autoIncrement: true });
                detectionsStore.createIndex('screeningId', 'screeningId', { unique: false });
                detectionsStore.createIndex('type', 'type', { unique: false });
                detectionsStore.createIndex('severity', 'severity', { unique: false });
            }

            // Store for climate/vulnerability data
            if (!database.objectStoreNames.contains('vulnerabilityData')) {
                const vulnStore = database.createObjectStore('vulnerabilityData', { keyPath: 'id', autoIncrement: true });
                vulnStore.createIndex('district', 'district', { unique: false });
                vulnStore.createIndex('riskType', 'riskType', { unique: false });
            }

            // Store for sync queue (offline actions waiting to sync)
            if (!database.objectStoreNames.contains('syncQueue')) {
                const syncStore = database.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
                syncStore.createIndex('action', 'action', { unique: false });
                syncStore.createIndex('timestamp', 'timestamp', { unique: false });
            }

            // Store for CAN recommendations (local forest produce suggestions)
            if (!database.objectStoreNames.contains('canRecommendations')) {
                const canStore = database.createObjectStore('canRecommendations', { keyPath: 'id', autoIncrement: true });
                canStore.createIndex('deficiency', 'deficiency', { unique: false });
                canStore.createIndex('region', 'region', { unique: false });
            }
        };
    });
};

// Generic CRUD operations
export const addRecord = (storeName, data) => {
    return new Promise((resolve, reject) => {
        if (!db) {
            reject(new Error('Database not initialized'));
            return;
        }
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.add({ ...data, createdAt: new Date().toISOString() });

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const getRecord = (storeName, id) => {
    return new Promise((resolve, reject) => {
        if (!db) {
            reject(new Error('Database not initialized'));
            return;
        }
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const getAllRecords = (storeName) => {
    return new Promise((resolve, reject) => {
        if (!db) {
            reject(new Error('Database not initialized'));
            return;
        }
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const updateRecord = (storeName, data) => {
    return new Promise((resolve, reject) => {
        if (!db) {
            reject(new Error('Database not initialized'));
            return;
        }
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.put({ ...data, updatedAt: new Date().toISOString() });

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const deleteRecord = (storeName, id) => {
    return new Promise((resolve, reject) => {
        if (!db) {
            reject(new Error('Database not initialized'));
            return;
        }
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
};

// Query by index
export const getByIndex = (storeName, indexName, value) => {
    return new Promise((resolve, reject) => {
        if (!db) {
            reject(new Error('Database not initialized'));
            return;
        }
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const index = store.index(indexName);
        const request = index.getAll(value);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

// Sync queue operations
export const addToSyncQueue = (action, data) => {
    return addRecord('syncQueue', {
        action,
        data,
        timestamp: new Date().toISOString(),
        retries: 0
    });
};

export const processSyncQueue = async () => {
    const queue = await getAllRecords('syncQueue');
    // Process each item and sync to server
    // This would be implemented when online connectivity is detected
    return queue;
};

// Get unsynced screenings count
export const getUnsyncedCount = async () => {
    const screenings = await getByIndex('screenings', 'synced', false);
    return screenings.length;
};

export default {
    initDB,
    addRecord,
    getRecord,
    getAllRecords,
    updateRecord,
    deleteRecord,
    getByIndex,
    addToSyncQueue,
    processSyncQueue,
    getUnsyncedCount
};
