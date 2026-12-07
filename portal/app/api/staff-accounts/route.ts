import {workspaceAuthMode} from '../../../lib/workspace-env';
import {staffGet,staffPost} from '../../../lib/supabase-auth/handlers';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(request:Request){return workspaceAuthMode()==='supabase'?staffGet(request):Response.json({error:'Staff account management is not enabled.'},{status:404});}
export async function POST(request:Request){return workspaceAuthMode()==='supabase'?staffPost(request):Response.json({error:'Staff account management is not enabled.'},{status:404});}
