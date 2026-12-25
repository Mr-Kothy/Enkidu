import {mountNotes} from './notes.js';
import {getJournal,setJournal} from './prefs.js';
mountNotes({journal:true,name:'Den\u00edk',icon:'pencil',flag:'journal',get:getJournal,set:setJournal,after:['N\u00e1vyky','Pozn\u00e1mky','Kalend\u00e1\u0159'],search:'Hledat v den\u00edku',empty:'Zat\u00edm \u017e\u00e1dn\u00e9 z\u00e1znamy. Klikni na \uff0b a napi\u0161 dne\u0161n\u00ed den.',newLabel:'Dne\u0161n\u00ed z\u00e1znam'});
