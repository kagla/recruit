export interface SmsProvider {
  sendVerificationCode(phone: string, code: string): Promise<boolean>;
}

class ConsoleSmsProvider implements SmsProvider {
  async sendVerificationCode(phone: string, code: string): Promise<boolean> {
    console.log(`\n========================================`);
    console.log(`  SMS Verification Code`);
    console.log(`  Phone: ${phone}`);
    console.log(`  Code:  ${code}`);
    console.log(`========================================\n`);
    return true;
  }
}

// 추후 CoolSMS 등 실제 서비스로 전환 시 이 클래스만 교체
// class CoolSmsProvider implements SmsProvider { ... }

function createSmsProvider(): SmsProvider {
  const provider = process.env.SMS_PROVIDER || "console";
  switch (provider) {
    case "console":
    default:
      return new ConsoleSmsProvider();
  }
}

export const smsProvider = createSmsProvider();

export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
