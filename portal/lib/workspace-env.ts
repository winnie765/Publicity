export const workspacePassword=()=>process.env.WORKSPACE_PASSWORD||'';
export const automationSecret=()=>process.env.REPORT_AUTOMATION_SECRET||'';
// Explicit deployment cutover. No password fallback is accepted in accounts mode.
export const workspaceAuthMode=()=>process.env.WORKSPACE_AUTH_MODE||'legacy';
export const workspaceSessionSecret=()=>process.env.WORKSPACE_SESSION_SECRET||'';
export const workspaceAuthKey=()=>workspaceAuthMode()==='supabase'?(workspaceSessionSecret()||process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||''):workspaceAuthMode()==='accounts'?workspaceSessionSecret():workspacePassword();
