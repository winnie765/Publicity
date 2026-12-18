import {workspaceAuthMode} from '../../../../lib/workspace-env';
import {workspaceGuard,requestAccount,cookieHeader} from '../../../../lib/workspace-security';
import {verifyAccountPassword} from '../../../../lib/workspace-passwords';
import {changeOwnPassword} from '../../../../lib/workspace-accounts';
import {passwordAttempt,clearLoginFailures} from '../../../../lib/workspace-auth-state';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(request:Request){if(workspaceAuthMode()==='supabase')return (await import('../../../../lib/supabase-auth/handlers')).supabasePasswordPost(request);
 const denied=await workspaceGuard(request);if(denied)return denied;
 const account=await requestAccount(request);if(!account)return Response.json({error:'Account sign-in required.'},{status:401});
 try{
  const raw=await request.text();if(raw.length>1200)return Response.json({error:'Request is too large.'},{status:413});
  const body=JSON.parse(raw);
  if(!await passwordAttempt(request,Date.now(),undefined,'password-change:'+account.email))return Response.json({error:'Too many attempts. Try again in 15 minutes.'},{status:429});
  if(typeof body.currentPassword!=='string'||body.currentPassword.length>128||!await verifyAccountPassword(body.currentPassword,account.passwordHash))return Response.json({error:'Your current password was not recognised.'},{status:401});
  await changeOwnPassword(account,body.password,body.confirmPassword);await clearLoginFailures(account.email);
  return Response.json({ok:true},{headers:{'Cache-Control':'no-store','Set-Cookie':cookieHeader(request,'',true)}});
 }catch(error){const message=error instanceof Error?error.message:'';return Response.json({error:/^(Use a password|Passwords do not match)/.test(message)?message:'Your password could not be changed. Please retry.'},{status:400,headers:{'Cache-Control':'no-store'}});}
}
