export function openTasks() {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('enkidu',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('tasks',{keyPath:'id',autoIncrement:true});
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>resolve(req.result);
  });
}
export function tasksOperation(db, mode, action) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('tasks',mode);
    const request=action(tx.objectStore('tasks'));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  });
}
