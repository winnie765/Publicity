/** Public external link only; never fetched by the server. Empty is intentional. */
export function brandWebsite(value:unknown):string{
 if(value===undefined||value===null||value==='')return '';
 if(typeof value!=='string')throw Error('Enter a valid HTTPS Official Website URL, or leave it blank.');
 const text=value.trim();if(!text)return '';
 try{const url=new URL(text);if(text.length>2000||!/^https:\/\//i.test(text)||/[\\\u0000-\u0020]/.test(text)||url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.')||url.hostname.endsWith('.')||url.hostname==='localhost')throw Error();return url.href;}catch{throw Error('Enter a valid HTTPS Official Website URL, or leave it blank.');}
}
export function publicBrandWebsite(value:unknown){try{return brandWebsite(value);}catch{return '';}}
