// Shared local, explicit file transport. No network or persistent browser storage.
export async function readJson(file,validate,maxBytes=2500000){if(!file||file.size>maxBytes)throw Error('Filen er for stor eller mangler.');return validate(JSON.parse(await file.text()));}
export function downloadFile(name,content,type){const u=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
