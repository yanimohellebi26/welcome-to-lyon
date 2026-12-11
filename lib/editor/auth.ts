import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { isEditor } from './policy';
export async function getEditor() {
  const user = await getChatGPTUser();
  const config = env as unknown as { EDITOR_USER_IDS?: string };
  return user && isEditor(user.userId, config.EDITOR_USER_IDS) ? user : null;
}
