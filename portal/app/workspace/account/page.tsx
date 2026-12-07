import {workspaceAuthMode} from '../../../lib/workspace-env';
import AccountPassword from '../../account-password';
export const dynamic='force-dynamic';
export default function Page(){return <AccountPassword supabase={workspaceAuthMode()==='supabase'}/>;}
