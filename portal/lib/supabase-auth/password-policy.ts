import {validatePasswordConfirmation} from '../workspace-passwords';
/** Supabase's bcrypt limit is bytes, not JavaScript character count. Never truncate. */
export function validateStaffPassword(password:unknown,confirmation:unknown):asserts password is string{
 validatePasswordConfirmation(password,confirmation);
 if(Buffer.byteLength(password,'utf8')>72)throw Error('Use a shorter password for Supabase: at least 12 characters with letters, numbers and special characters, and no more than 72 UTF-8 bytes.');
}
