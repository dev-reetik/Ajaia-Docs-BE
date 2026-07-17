import 'dotenv/config';
import { supabase } from './supabase.js';

const EMPTY = '00000000-0000-0000-0000-000000000000';

// seed demo users and a shared sample doc
async function run() {
  await supabase.from('document_shares').delete().neq('document_id', EMPTY);
  await supabase.from('documents').delete().neq('id', EMPTY);
  await supabase.from('users').delete().neq('id', EMPTY);

  const { data: users, error: userErr } = await supabase
    .from('users')
    .insert([
      { name: 'Alice', email: 'alice@ajaia.test' },
      { name: 'Bob', email: 'bob@ajaia.test' },
    ])
    .select();
  if (userErr) throw userErr;

  const alice = users.find((u) => u.email === 'alice@ajaia.test');
  const bob = users.find((u) => u.email === 'bob@ajaia.test');

  const { data: doc, error: docErr } = await supabase
    .from('documents')
    .insert({
      title: 'Welcome to Ajaia Docs',
      content:
        '<h1>Welcome</h1><p>This is a <b>sample</b> document owned by Alice and <i>shared</i> with Bob.</p><ul><li>Rich text</li><li>File import</li><li>Sharing</li></ul>',
      owner_id: alice.id,
    })
    .select()
    .single();
  if (docErr) throw docErr;

  await supabase.from('document_shares').insert({ document_id: doc.id, user_id: bob.id });

  console.log('Seeded users:');
  console.log('  alice@ajaia.test');
  console.log('  bob@ajaia.test');
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
