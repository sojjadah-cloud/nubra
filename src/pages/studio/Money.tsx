import { Panel, Stat, WsPage } from "../../components/workspace";
import { AtLaunch, ButtonLink, Empty } from "../../components/ui";
import { useLang } from "../../lib/i18n";
import { SettingsForm } from "../learn/Learn";
import { MoneyPath } from "../public/Home";

export function Finance() {
  const { t } = useLang();
  const none = t("لا توجد حركات في نسخة العرض", "No transactions in the showcase");
  return (
    <WsPage title={t("النظرة المالية", "Financial overview")} lead={t("أرباحك والمحجوز والمتاح للصرف.", "Your earnings, held amounts, and what is available for payout.")}>
      <dl className="stats three"><Stat label={t("محجوز بانتظار التنفيذ", "Held pending delivery")} value="—" note={none} /><Stat label={t("متاح للصرف", "Available for payout")} value="—" note={none} /><Stat label={t("صُرف حتى الآن", "Paid out to date")} value="—" note={none} /></dl>
      <Panel title={t("كيف يصلك المبلغ", "How the money reaches you")}><MoneyPath expert /></Panel>
      <Panel><Empty icon="wallet" title={t("لا نعرض أرقامًا مختلقة", "We do not show invented figures")} action={<ButtonLink to="/studio/courses/new" variant="secondary">{t("جهّز دورة لتبيعها عند الإطلاق", "Prepare a course to sell at launch")}</ButtonLink>}>{t("يبدأ الرسم المالي والسجل مع أول حجز حقيقي.", "The financial chart and ledger begin with your first real booking.")}</Empty></Panel>
    </WsPage>
  );
}
export function Payments() {
  const { t } = useLang();
  return (
    <WsPage title={t("المدفوعات والصرف", "Payments & payouts")} lead={t("يُصرف صافي المبلغ إلى حسابك البنكي بعد تأكيد التنفيذ.", "The net amount is paid to your bank account once delivery is confirmed.")}>
      <Panel title={t("حساب الصرف", "Payout account")}><p className="dim">{t("لا تُدخل بيانات بنكية في نسخة العرض. تضيف حسابك بعد التحقق عند الإطلاق.", "Do not enter bank details in the showcase. You add your account after verification, at launch.")}</p><AtLaunch>{t("ربط الحساب البنكي وطلب الصرف", "Linking a bank account and requesting payouts")}</AtLaunch></Panel>
      <Panel title={t("سجل المدفوعات", "Payment history")}><Empty icon="card" title={t("لا توجد مدفوعات", "No payments")}>{t("كل حجز يمر بثلاث حالات: محجوز، ثم مؤكد، ثم مصروف.", "Each booking moves through three states: held, confirmed, then paid out.")}</Empty></Panel>
    </WsPage>
  );
}
export function Invoices() {
  const { t } = useLang();
  return <WsPage title={t("الفواتير", "Invoices")} lead={t("فاتورة لكل مبلغ يُصرف إليك.", "An invoice for every amount paid out to you.")}><Panel><Empty icon="receipt" title={t("لا توجد فواتير", "No invoices")}>{t("تصدر الفاتورة تلقائيًا عند صرف المبلغ، ويمكنك تنزيلها من هنا.", "An invoice is issued automatically when a payout is made, and you can download it here.")}</Empty></Panel></WsPage>;
}
export function StudioSettings() {
  const { t } = useLang();
  return <WsPage title={t("إعدادات الحساب", "Account settings")}><SettingsForm /><Panel title={t("الأمان", "Security")}><p className="dim">{t("الدخول ببصمة الوجه أو الجهاز اختياري. ويُمنع إغلاق الحساب أثناء وجود حجز أو مبلغ محجوز.", "Face or device sign-in is optional. An account cannot be closed while a booking or held amount is active.")}</p><AtLaunch>{t("الدخول بالبصمة وإغلاق الحساب", "Biometric sign-in and account closure")}</AtLaunch></Panel></WsPage>;
}
