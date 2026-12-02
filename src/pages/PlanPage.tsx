import {
  Backpack,
  Check,
  Copy,
  HeartPulse,
  PhoneCall,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SURVIVAL_KIT_ITEMS, USER_PROFILE_TAGS } from '../data/survivalKit';
import { trackEvent } from '../services/analytics';
import type { TranslationDict } from '../i18n/translations';
import type {
  CustomKitItem,
  EmergencyPlan,
  FamilyContact,
  GeoPoint,
  Locale,
  LocalizedText,
  SurvivalKitItem,
  UserProfileTag,
} from '../types/safety';

interface PlanPageProps {
  t: TranslationDict;
  locale: Locale;
  userLocation: GeoPoint;
  checkedKitIds: string[];
  onToggleKitItem: (id: string) => void;
  customKitItems: CustomKitItem[];
  onAddCustomKitItem: (label: string) => void;
  onRemoveCustomKitItem: (id: string) => void;
  profileTags: UserProfileTag[];
  onToggleProfileTag: (tag: UserProfileTag) => void;
  plan: EmergencyPlan;
  onUpdatePlan: (plan: EmergencyPlan) => void;
}

export function PlanPage({
  t,
  locale,
  userLocation,
  checkedKitIds,
  onToggleKitItem,
  customKitItems,
  onAddCustomKitItem,
  onRemoveCustomKitItem,
  profileTags,
  onToggleProfileTag,
  plan,
  onUpdatePlan,
}: PlanPageProps) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [phone, setPhone] = useState('');
  const [customItemText, setCustomItemText] = useState('');
  const [safeCopied, setSafeCopied] = useState(false);

  // Filter survival kit items: base items + tailored items matching selected profileTags
  const visibleKitItems = useMemo(() => {
    return SURVIVAL_KIT_ITEMS.filter(
      (item) => !item.profileTag || profileTags.includes(item.profileTag),
    );
  }, [profileTags]);

  const totalCount = visibleKitItems.length + customKitItems.length;
  const checkedCount =
    visibleKitItems.filter((i) => checkedKitIds.includes(i.id)).length +
    customKitItems.filter((c) => checkedKitIds.includes(c.id)).length;
  const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  const categoryLabels: Record<Exclude<SurvivalKitItem['category'], 'custom'>, string> = {
    water_food: t.plan.catWaterFood,
    medical: t.plan.catMedical,
    comms_light: t.plan.catCommsLight,
    docs_cash: t.plan.catDocsCash,
    hygiene_warmth: t.plan.catHygieneWarmth,
  };

  const categories: Exclude<SurvivalKitItem['category'], 'custom'>[] = [
    'water_food',
    'medical',
    'comms_light',
    'docs_cash',
    'hygiene_warmth',
  ];

  // Tokyo Bosai / Citizen style "I'm Safe" message
  const nowStr = new Date().toLocaleTimeString(locale === 'ko' ? 'ko-KR' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const latStr = userLocation.lat.toFixed(5);
  const lngStr = userLocation.lng.toFixed(5);
  const imSafeMsg: LocalizedText = {
    ko: `[무사히 안부 확인] 저는 현재 안전합니다! (${nowStr}) 위치: https://maps.google.com/?q=${latStr},${lngStr}`,
    en: `[Musahi Safety Check-in] I am safe right now! (${nowStr}) Location: https://maps.google.com/?q=${latStr},${lngStr}`,
    zh: `[Musahi 报平安] 我目前安全！(${nowStr}) 位置: https://maps.google.com/?q=${latStr},${lngStr}`,
    ja: `[Musahi 安否確認] 私は現在無事です！(${nowStr}) 現在地: https://maps.google.com/?q=${latStr},${lngStr}`,
  };

  const handleShareSafe = async () => {
    trackEvent('im_safe_share', { locale });
    const text = imSafeMsg[locale];
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Musahi Safety Check-in', text });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setSafeCopied(true);
      setTimeout(() => setSafeCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const next: FamilyContact = {
      id: `c-${Date.now()}`,
      name: name.trim(),
      relation: relation.trim() || '-',
      phone: phone.trim(),
    };
    onUpdatePlan({ ...plan, contacts: [...plan.contacts, next] });
    setName('');
    setRelation('');
    setPhone('');
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItemText.trim()) return;
    onAddCustomKitItem(customItemText.trim());
    setCustomItemText('');
  };

  const handleRemoveContact = (id: string) => {
    onUpdatePlan({ ...plan, contacts: plan.contacts.filter((c) => c.id !== id) });
  };

  const safeCardTitle: LocalizedText = {
    ko: '나 안전해요 (가족에게 원터치 안부 전송)',
    en: "I'm Safe — 1-Tap Family Check-in",
    zh: '我安全 — 一键向家人报平安',
    ja: '無事です — 家族へワンタップ安否共有',
  };

  const profileTitle: LocalizedText = {
    ko: '내 상황 맞춤 설정 (선택 시 생존물품 자동 추가)',
    en: 'My Needs Profile (Auto-tailors Go-Bag items)',
    zh: '个人需求标签 (自动推荐定制应急物资)',
    ja: '自分の状況タグ (選択すると非常持出袋を自動最適化)',
  };

  const customPlaceholder: LocalizedText = {
    ko: '직접 물품 추가 (예: 고양이 츄르, 여분 콘택트렌즈)',
    en: 'Add custom item (e.g., contact lenses, specific meds)',
    zh: '添加自定义物资 (如: 隐形眼镜、特定药品)',
    ja: 'カスタム項目を追加 (例: コンタクトレンズ、常備薬)',
  };

  const tailoredBadge: LocalizedText = {
    ko: '맞춤',
    en: 'Tailored',
    zh: '定制',
    ja: '個別',
  };

  return (
    <section aria-labelledby="plan-heading" className="space-y-5">
      <div>
        <h2 id="plan-heading" className="text-xl font-extrabold text-slate-900">
          {t.plan.title}
        </h2>
        <p className="text-xs text-slate-500">{t.plan.subtitle}</p>
      </div>

      {/* 0. Tokyo Bosai Style 1-Tap "I'm Safe" Check-in Card */}
      <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-emerald-950">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <span className="text-sm">{safeCardTitle[locale]}</span>
          </div>
          <button
            type="button"
            onClick={handleShareSafe}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
          >
            {safeCopied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            {safeCopied
              ? t.sos.copied
              : locale === 'ko'
                ? '안부 공유 / 복사'
                : 'Share / Copy'}
          </button>
        </div>
        <p className="mt-2 rounded-xl bg-white/80 px-3 py-2 font-mono text-[11px] text-emerald-950">
          {imSafeMsg[locale]}
        </p>
      </div>

      {/* 1. Family Emergency Contacts */}
      <div className="a11y-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Users className="h-4 w-4 text-rose-600" />
            {t.plan.contactsTitle}
          </h3>
          <span className="text-[11px] font-semibold text-emerald-700">{t.plan.savedNotice}</span>
        </div>

        <div className="mt-3 space-y-2">
          {plan.contacts.map((contact) => (
            <div
              key={contact.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900">
                  {contact.name}{' '}
                  <span className="text-xs font-medium text-slate-500">({contact.relation})</span>
                </div>
                <div className="font-mono text-xs text-slate-600">{contact.phone}</div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  {t.plan.call}
                </a>
                <button
                  type="button"
                  onClick={() => handleRemoveContact(contact.id)}
                  aria-label={t.plan.delete}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddContact} className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.plan.namePlaceholder}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <input
            type="text"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder={t.plan.relationPlaceholder}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.plan.phonePlaceholder}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            {t.plan.addContact}
          </button>
        </form>
      </div>

      {/* 2. Family Meeting Points & Medical Notes */}
      <div className="a11y-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <HeartPulse className="h-4 w-4 text-blue-600" />
          {t.plan.meetingTitle}
        </h3>
        <div className="mt-3 space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700">{t.plan.primaryMeeting}</label>
            <input
              type="text"
              value={plan.primaryMeetingPoint}
              onChange={(e) => onUpdatePlan({ ...plan, primaryMeetingPoint: e.target.value })}
              placeholder={t.plan.primaryMeetingPlaceholder}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">{t.plan.secondaryMeeting}</label>
            <input
              type="text"
              value={plan.secondaryMeetingPoint}
              onChange={(e) => onUpdatePlan({ ...plan, secondaryMeetingPoint: e.target.value })}
              placeholder={t.plan.secondaryMeetingPlaceholder}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">{t.plan.medicalNotes}</label>
            <textarea
              rows={2}
              value={plan.medicalNotes}
              onChange={(e) => onUpdatePlan({ ...plan, medicalNotes: e.target.value })}
              placeholder={t.plan.medicalNotesPlaceholder}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 3. Alertswiss + Ansimi Persona-Tailored Survival Go-Bag */}
      <div className="a11y-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Backpack className="h-4 w-4 text-emerald-600" />
            {t.plan.kitTitle}
          </h3>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
            {progressPct}% {t.plan.kitProgress}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Persona / Needs Selector Chips */}
        <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-950">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            {profileTitle[locale]}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {USER_PROFILE_TAGS.map((tag) => {
              const active = profileTags.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onToggleProfileTag(tag.id)}
                  className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-indigo-200 bg-white text-indigo-900 hover:bg-indigo-100'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {tag.label[locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Categorized Checklist */}
        <div className="mt-4 space-y-4">
          {categories.map((cat) => {
            const items = visibleKitItems.filter((i) => i.category === cat);
            return (
              <div key={cat}>
                <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  {categoryLabels[cat]}
                </h4>
                <div className="space-y-2">
                  {items.map((item) => {
                    const checked = checkedKitIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleKitItem(item.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                          checked
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : item.profileTag
                              ? 'border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            checked
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`text-sm font-bold ${
                                checked ? 'text-emerald-950 line-through' : 'text-slate-900'
                              }`}
                            >
                              {item.label[locale]}
                            </span>
                            {item.profileTag && (
                              <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                {tailoredBadge[locale]}
                              </span>
                            )}
                            {item.essential && (
                              <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-700">
                                {t.plan.essential}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">{item.note[locale]}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Alertswiss-style Custom User Entries */}
          {customKitItems.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {locale === 'ko' ? '내가 추가한 물품' : 'My Custom Items'}
              </h4>
              <div className="space-y-2">
                {customKitItems.map((c) => {
                  const checked = checkedKitIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                        checked ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleKitItem(c.id)}
                        className="flex flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            checked
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            checked ? 'text-emerald-950 line-through' : 'text-slate-900'
                          }`}
                        >
                          {c.label}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveCustomKitItem(c.id)}
                        aria-label={t.plan.delete}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add Custom Item Form */}
          <form onSubmit={handleAddCustom} className="flex gap-2 pt-2">
            <input
              type="text"
              value={customItemText}
              onChange={(e) => setCustomItemText(e.target.value)}
              placeholder={customPlaceholder[locale]}
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              {locale === 'ko' ? '추가' : 'Add'}
            </button>
          </form>
        </div>
      </div>

      {/* Hidden icon reference kept clean */}
      <Copy className="hidden" />
    </section>
  );
}
