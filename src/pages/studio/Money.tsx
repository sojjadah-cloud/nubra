import { Panel, Stat, WsPage } from "../../components/workspace";
import { ButtonLink, Empty } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { SettingsForm } from "../learn/Learn";
import { MoneyPath } from "../public/Home";

export function Finance() {
  const { t, amount } = useLang();
  const none = t("لا حركات بعد", "No transactions yet");
  return (
    <WsPage title={t("النظرة المالية", "Financial overview")} lead={t("أرباحك والمحجوز والمتاح للصرف.", "Your earnings, held amounts, and what is available for payout.")}>
      <dl className="stats three"><Stat label={t("محجوز بانتظار التنفيذ", "Held pending delivery")} value={amount(0)} note={none} /><Stat label={t("متاح للصرف", "Available for payout")} value={amount(0)} note={none} /><Stat label={t("صُرف حتى الآن", "Paid out to date")} value={amount(0)} note={none} /></dl>
      <Panel title={t("كيف يصلك المبلغ", "How the money reaches you")}><MoneyPath expert /></Panel>
      <Panel><Empty icon="wallet" title={t("سجلك المالي يبدأ مع أول حجز", "Your ledger starts with your first booking")} action={<ButtonLink to="/studio/courses/new" variant="secondary">{t("أنشئ دورة", "Create a course")}</ButtonLink>}>{t("كل مبلغ يُحجز أو يُصرف يظهر هنا.", "Every amount held or paid out appears here.")}</Empty></Panel>
    </WsPage>
  );
}
export function Payments() {
  const { t } = useLang();
  return (
    <WsPage title={t("المدفوعات والصرف", "Payments & payouts")} lead={t("يُصرف صافي المبلغ إلى حسابك البنكي بعد تأكيد التنفيذ.", "The net amount is paid to your bank account once delivery is confirmed.")}>
      <Panel title={t("حساب الصرف", "Payout account")}><p className="dim">{t("نضيف حساب الصرف معك بعد اكتمال التحقق. لا ترسل بياناتك البنكية في أي رسالة.", "We add your payout account with you once verification is complete. Never send bank details in a message.")}</p><ButtonLink to="/studio/verification" variant="secondary">{t("أكمل التحقق", "Complete verification")}</ButtonLink></Panel>
      <Panel title={t("سجل المدفوعات", "Payment history")}><Empty icon="card" title={t("لا توجد مدفوعات بعد", "No payments yet")}>{t("كل حجز يمر بثلاث حالات: محجوز، ثم مؤكد، ثم مصروف.", "Each booking moves through three states: held, confirmed, then paid out.")}</Empty></Panel>
    </WsPage>
  );
}
export function Invoices() {
  const { t } = useLang();
  return <WsPage title={t("الفواتير", "Invoices")} lead={t("فاتورة لكل مبلغ يُصرف إليك.", "An invoice for every amount paid out to you.")}><Panel><Empty icon="receipt" title={t("لا توجد فواتير بعد", "No invoices yet")}>{t("تصدر فاتورة مع كل مبلغ يُصرف إليك.", "An invoice is issued with every payout.")}</Empty></Panel></WsPage>;
}
export function StudioSettings() {
  const { t } = useLang();
  return <WsPage title={t("إعدادات الحساب", "Account settings")}><SettingsForm /></WsPage>;
}
