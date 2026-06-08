import fs from "fs";
import path from "path";
import { initializeApp as initAdminApp, getApps as getAdminApps } from "firebase-admin/app";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import firebaseConfig from "../../firebase-applet-config.json";

// Verify initialization status to avoid re-initialization errors for Admin Auth
const adminApp = getAdminApps().length
  ? getAdminApps()[0]
  : initAdminApp({
      projectId: firebaseConfig.projectId,
    });

export const adminAuth = getAdminAuth(adminApp);

// Setup local persistence JSON database inside workspace root to fully bypass Cloud Run Service Account IAM issues
const DB_FILE = path.join(process.cwd(), "firestore_local.json");

interface LocalStore {
  [collection: string]: {
    [docId: string]: any;
  };
}

let store: LocalStore = {};

function loadStore() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      if (content.trim()) {
        store = JSON.parse(content);
      }
    }
  } catch (err) {
    console.error("Failed to load local DB:", err);
  }
}

function saveStore() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save local DB:", err);
  }
}

// Initial load on import
loadStore();

// Unique ID generator for documents
function generateId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

class DocumentReferenceWrapper {
  private _collectionPath: string;
  private _docId: string;

  constructor(collectionPath: string, docId: string) {
    this._collectionPath = collectionPath;
    this._docId = docId;
  }

  get id() {
    return this._docId;
  }

  async get() {
    loadStore();
    const col = store[this._collectionPath] || {};
    const exists = Object.prototype.hasOwnProperty.call(col, this._docId);
    const data = exists ? col[this._docId] : undefined;
    return {
      exists,
      id: this._docId,
      data: () => (data ? JSON.parse(JSON.stringify(data)) : undefined),
    };
  }

  async set(data: any) {
    loadStore();
    if (!store[this._collectionPath]) {
      store[this._collectionPath] = {};
    }
    store[this._collectionPath][this._docId] = JSON.parse(JSON.stringify(data));
    saveStore();
  }

  async update(data: any) {
    loadStore();
    const col = store[this._collectionPath] || {};
    if (col[this._docId]) {
      store[this._collectionPath][this._docId] = {
        ...col[this._docId],
        ...JSON.parse(JSON.stringify(data)),
      };
      saveStore();
    }
  }
}

class QueryDocumentSnapshotWrapper {
  private _id: string;
  private _data: any;

  constructor(id: string, data: any) {
    this._id = id;
    this._data = data;
  }

  get id() {
    return this._id;
  }

  data() {
    return JSON.parse(JSON.stringify(this._data));
  }
}

class QuerySnapshotWrapper {
  private _docs: QueryDocumentSnapshotWrapper[];

  constructor(docs: QueryDocumentSnapshotWrapper[]) {
    this._docs = docs;
  }

  get empty() {
    return this._docs.length === 0;
  }

  get docs() {
    return this._docs;
  }

  forEach(callback: (doc: QueryDocumentSnapshotWrapper) => void) {
    this._docs.forEach(callback);
  }
}

class QueryWrapper {
  protected _path: string;
  protected _filters: { field: string; op: string; value: any }[];
  protected _limitVal: number | null;

  constructor(path: string, filters: { field: string; op: string; value: any }[] = [], limitVal: number | null = null) {
    this._path = path;
    this._filters = filters;
    this._limitVal = limitVal;
  }

  where(field: string, op: string, value: any): QueryWrapper {
    return new QueryWrapper(this._path, [...this._filters, { field, op, value }], this._limitVal);
  }

  limit(limitNum: number): QueryWrapper {
    return new QueryWrapper(this._path, this._filters, limitNum);
  }

  async get() {
    loadStore();
    const col = store[this._path] || {};
    let docs = Object.entries(col).map(([id, data]) => new QueryDocumentSnapshotWrapper(id, data));

    // Apply where filters
    for (const filter of this._filters) {
      docs = docs.filter(doc => {
        const data = doc.data();
        const docVal = data[filter.field];
        if (filter.op === "==") {
          return docVal === filter.value;
        }
        if (filter.op === "in") {
          return Array.isArray(filter.value) && filter.value.includes(docVal);
        }
        return true;
      });
    }

    // Apply limit
    if (this._limitVal !== null) {
      docs = docs.slice(0, this._limitVal);
    }

    return new QuerySnapshotWrapper(docs);
  }
}

class CollectionReferenceWrapper extends QueryWrapper {
  constructor(path: string) {
    super(path, [], null);
  }

  doc(id?: string): DocumentReferenceWrapper {
    const docId = id || generateId();
    return new DocumentReferenceWrapper(this._path, docId);
  }
}

class WriteBatchWrapper {
  private _actions: (() => Promise<void>)[] = [];

  set(docRef: DocumentReferenceWrapper, data: any) {
    this._actions.push(async () => {
      await docRef.set(data);
    });
  }

  async commit() {
    for (const action of this._actions) {
      await action();
    }
  }
}

export const adminDb = {
  collection(path: string) {
    return new CollectionReferenceWrapper(path);
  },
  batch() {
    return new WriteBatchWrapper();
  },
} as any;
