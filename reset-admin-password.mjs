import { createClient } from "@supabase/supabase-js";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });

const supabaseUrl = "https://szfznlpublsjnehymrir.supabase.co";

try {
  const serviceKey = await rl.question("Enter Supabase Secret/service_role key: ");
  const email = await rl.question("Enter your confirmed admin email: ");
  const password = await rl.question("Enter your new password: ");

  const supabase = createClient(supabaseUrl, serviceKey);

  const { data, error } = await supabase.auth.admin.listUsers();

  if (error) throw error;

  const user = data.users.find(
    (u) => u.email?.toLowerCase() === email.trim().toLowerCase()
  );

  if (!user) {
    throw new Error("Admin account not found.");
  }

  const { error: updateError } =
    await supabase.auth.admin.updateUserById(user.id, {
      password,
    });

  if (updateError) throw updateError;

  console.log("\nSUCCESS: Admin password updated.");
} catch (error) {
  console.error("\nFAILED:", error.message);
} finally {
  rl.close();
}