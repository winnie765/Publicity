const normal=(value:unknown)=>String(value??'').normalize('NFKC').toLocaleLowerCase('en-SG').replace(/[^\p{L}\p{N}]/gu,'');
/** Match anywhere, retaining Chinese characters and ignoring punctuation/spacing differences. */
export function matchesPostSearch(values:unknown[],query:string){const needle=normal(query);return !needle||normal(values.join(' ')).includes(needle);}
