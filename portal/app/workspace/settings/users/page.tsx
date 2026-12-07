import {workspaceAuthMode} from '../../../../lib/workspace-env';
import StaffAccountManagement from '../../../staff-account-management';
import AuthorisedUsers from '../../../authorised-users';
export const dynamic='force-dynamic';
export default function Page(){return workspaceAuthMode()==='supabase'?<StaffAccountManagement/>:<AuthorisedUsers/>;}
