require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in server/.env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const args = process.argv.slice(2);
const getArg = (name, fallback = '') => {
  const flag = `--${name}`;
  const index = args.findIndex((value) => value === flag || value.startsWith(`${flag}=`));
  if (index === -1) return fallback;
  const current = args[index];
  if (current.includes('=')) return current.split('=').slice(1).join('=');
  return args[index + 1] || fallback;
};

const email = getArg('email', process.env.ADMIN_EMAIL || 'admin@zahabitexia.com');
const password = getArg('password', process.env.ADMIN_PASSWORD || 'Admin@12345');
const name = getArg('name', process.env.ADMIN_NAME || 'Admin');

if (!email || !password) {
  console.error('Usage: npm run seed:admin -- --email admin@domain.com --password StrongPass123 --name Admin');
  process.exit(1);
}

async function main() {
  const normalizedEmail = email.toLowerCase().trim();

  const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) throw listError;

  let user = listData.users.find((item) => item.email?.toLowerCase() === normalizedEmail);

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
      user_metadata: { name },
    });

    if (error) throw error;
    user = data.user;
    console.log(`Created auth user: ${normalizedEmail}`);
  } else {
    console.log(`Auth user already exists: ${normalizedEmail}`);

    const { error: updateUserError } = await supabase.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
      user_metadata: { name },
    });

    if (updateUserError) throw updateUserError;
    console.log(`Updated auth user password for ${normalizedEmail}`);
  }

  const adminRow = {
    user_id: user.id,
    email: normalizedEmail,
    name,
  };

  const { data: existingAdmin, error: adminLookupError } = await supabase
    .from('admin_users')
    .select('*')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (adminLookupError) throw adminLookupError;

  if (existingAdmin) {
    const { error: updateError } = await supabase
      .from('admin_users')
      .update(adminRow)
      .eq('email', normalizedEmail);

    if (updateError) throw updateError;
    console.log(`Updated admin record for ${normalizedEmail}`);
  } else {
    const { error: insertError } = await supabase
      .from('admin_users')
      .insert(adminRow);

    if (insertError) throw insertError;
    console.log(`Inserted admin record for ${normalizedEmail}`);
  }

  console.log('Admin account is ready. Use the same email/password to sign in at /admin');
}

main().catch((error) => {
  console.error('Failed to seed admin account:');
  console.error(error.message || error);
  process.exit(1);
});
