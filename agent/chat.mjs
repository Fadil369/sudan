// The conversation: rules and fixed templates, so every action is predictable and nothing is saved without a clear yes.
import { catalogue, findServices, makePlan, normalize, searchBook } from './core.mjs';

const IDLE_MS = 30 * 60 * 1000;
const PER_PERSON = 20;
// Lark renders <at ...> tags inside text, so text typed by people never keeps angle brackets.
export const clean = (s, max) => String(s).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);

const is = (text, ...list) => list.some((w) => normalize(w) === text);
const starts = (text, ...list) => { for (const w of list.map(normalize)) if (text === w || text.startsWith(w + ' ')) return text.slice(w.length).trim(); return null; };

export function createChat({ store = null, onPledge = () => {}, now = () => Date.now() } = {}) {
  const sessions = new Map();

  return function reply(who, raw, options = {}) {
    const { personal = true } = options;
    const input = clean(raw, 400).replace(/^\//, '');
    const text = normalize(input);
    let s = sessions.get(who);
    if (s && now() - s.at > IDLE_MS) s = null;
    const lang = /[؀-ۿ]/.test(input) ? 'ar' : /[a-z]/i.test(input) ? 'en' : s?.lang || 'ar';
    const t = (ar, en) => (lang === 'ar' ? ar : en);
    const title = (x) => x.title[lang];
    const withLang = (u) => { const url = new URL(u); url.searchParams.set('lang', lang); return url.toString(); };
    const keep = (flow, data = {}) => sessions.set(who, { flow, data, lang, at: now() });
    const end = () => sessions.delete(who);
    const menu = () => `${t('أهلًا. أستطيع أن:', 'Hello. I can:')}\n• ${t('«الخدمات»: كل ما يمكنك فعله', '"services": everything you can do')}\n• ${t('«خطوات»: مسارات خطوة بخطوة', '"journeys": step-by-step paths')}\n• ${t('«خطة»: أبني لك خطة ٩٠ يومًا', '"plan": build you a 90-day plan')}\n• ${t('«ابحث …»: أبحث في الكتاب', '"search …": search the book')}\n• ${store ? t('«عهد»: أسجّل عهد إنتاج · «عهودي» · «احذف بياناتي»', '"pledge": record a production pledge · "my pledges" · "delete my data"') : t('«عهد»: أرشدك إلى كتابة عهد إنتاج', '"pledge": show you how to write a production pledge')}\n${catalogue.notice[lang]}`;
    const serviceLine = (x) => `• ${title(x)} (${x.id})\n  ${withLang(x.page)}`;
    const numbered = (list) => list.map((x, i) => `${i + 1}. ${x}`).join('\n');

    if (is(text, 'cancel', 'stop', 'الغاء', 'إلغاء', 'توقف')) { end(); return t('أُلغي. لم يُحفظ شيء.', 'Cancelled. Nothing was saved.'); }

    if (s) {
      const { flow, data } = s;
      const products = Object.keys(catalogue.plan.products);
      const pickFrom = (list) => list[Number(text) - 1];
      const productList = () => numbered(products.map((p) => catalogue.plan.products[p][lang]));
      const regionList = () => numbered(catalogue.plan.regions.map((r) => r.split(' / ')[lang === 'ar' ? 1 : 0]));
      if (flow === 'plan-region') {
        const region = pickFrom(catalogue.plan.regions) || catalogue.plan.regions.find((r) => r.split(' / ').some((n) => normalize(n) === text));
        if (!region) return `${t('اختر رقم الإقليم:', 'Reply with the region number:')}\n${regionList()}`;
        keep('plan-product', { region });
        return `${t('أي سلسلة إنتاج؟', 'Which production chain?')}\n${productList()}`;
      }
      if (flow === 'plan-product' || flow === 'pledge-product') {
        const product = pickFrom(products) || products.find((p) => is(text, p, catalogue.plan.products[p].ar, catalogue.plan.products[p].en));
        if (!product) return `${t('اختر رقمًا:', 'Reply with a number:')}\n${productList()}`;
        if (flow === 'plan-product') {
          end();
          const plan = makePlan(data.region, product, lang);
          return `${plan.title}\n${numbered(plan.steps)}\n\n${t('خطة توضيحية. عدّلها على الموقع: ', 'An illustrative plan. Adjust it on the site: ')}${withLang(catalogue.services.find((x) => x.id === 'planner').start)}`;
        }
        keep('pledge-line', { ...data, product });
        return t('اكتب عهدك في جملة واحدة.', 'Write your pledge in one sentence.');
      }
      if (flow === 'pledge-name') {
        const name = clean(input, 60);
        if (!name) return t('ما اسمك أو اسم حلقتك؟', 'What is your name or circle name?');
        keep('pledge-product', { name });
        return `${t('أي سلسلة إنتاج؟', 'Which production chain?')}\n${productList()}`;
      }
      if (flow === 'pledge-line') {
        const line = clean(input, 300);
        if (!line) return t('اكتب عهدك في جملة واحدة.', 'Write your pledge in one sentence.');
        keep('pledge-confirm', { ...data, line });
        return `${t('راجع قبل الحفظ:', 'Check before saving:')}\n${data.name}\n${catalogue.plan.products[data.product][lang]}\n${line}\n\n${t('سيُحفظ مع معرّف حسابك في Lark على جهاز مشغّل البوت، ويمكنك حذفه برسالة «احذف بياناتي». لا تكتب أرقام هوية أو بيانات حساسة. أرسل «نعم» للحفظ أو «إلغاء».', 'It will be saved with your Lark account id on the bot operator’s computer; send "delete my data" to remove it. Do not include ID numbers or sensitive details. Send "yes" to save, or "cancel".')}`;
      }
      if (flow === 'pledge-confirm') {
        if (!is(text, 'yes', 'نعم')) return t('أرسل «نعم» للحفظ أو «إلغاء».', 'Send "yes" to save, or "cancel".');
        end();
        const row = { who, ...data, date: new Date(now()).toISOString().slice(0, 10) };
        store.add(row);
        onPledge(row);
        return t('حُفظ عهدك. شكرًا.', 'Your pledge is saved. Thank you.');
      }
      if (flow === 'delete-confirm') {
        end();
        if (!is(text, 'yes', 'نعم')) return t('لم يُحذف شيء.', 'Nothing was deleted.');
        const n = store.remove(who);
        return t(`حُذفت عهودك (${n}).`, `Your pledges were deleted (${n}).`);
      }
    }

    if (!text || is(text, 'help', 'hi', 'hello', 'start', 'menu', 'مساعدة', 'مرحبا', 'السلام عليكم', 'القائمة')) return menu();
    if (is(text, 'services', 'الخدمات', 'خدمات')) return `${catalogue.topics.map((tp) => `${title(tp)}\n${catalogue.services.filter((x) => x.topic === tp.id).map((x) => `• ${title(x)} (${x.id})`).join('\n')}`).join('\n\n')}\n\n${t('أرسل اسم الخدمة أو رمزها.', 'Send a service name or its code.')}`;
    if (is(text, 'journeys', 'journey', 'خطوات', 'خطوة بخطوة')) return `${catalogue.journeys.map((j) => `• ${title(j)} (${j.id})`).join('\n')}\n\n${t('أرسل الرمز لعرض خطواته.', 'Send a code to see its steps.')}`;
    const journey = catalogue.journeys.find((j) => is(text, j.id, j.title.ar, j.title.en));
    if (journey) return `${title(journey)}\n${numbered(journey.steps.map((st) => `${st.title[lang]}: ${st.services.map((id) => title(catalogue.services.find((x) => x.id === id))).join(st.rule === 'or' ? t(' أو ', ' or ') : t('، ', ', '))}`))}\n${withLang(journey.page)}`;
    if (is(text, 'plan', 'خطة', '90 day plan')) { keep('plan-region'); return `${t('أين أنت؟ أرسل رقم الإقليم:', 'Where are you? Reply with the region number:')}\n${numbered(catalogue.plan.regions.map((r) => r.split(' / ')[lang === 'ar' ? 1 : 0]))}`; }
    // Anything that stores or shows a person's own records happens in direct messages only.
    if (!personal && is(text, 'pledge', 'my pledges', 'delete my data', 'عهد', 'عهد انتاج', 'عهودي', 'احذف بياناتي')) return t('راسلني في محادثة خاصة لهذا.', 'Send me a direct message for that.');
    if (is(text, 'pledge', 'عهد', 'عهد انتاج')) {
      if (!store) return `${t('اكتب عهدك على الموقع. يبقى على جهازك ولا يصل إلى أحد:', 'Write your pledge on the website. It stays on your device and nobody receives it:')}\n${withLang(catalogue.services.find((x) => x.id === 'pledge').start)}`;
      if (store.of(who).length >= PER_PERSON) return t('بلغت الحد الأقصى للعهود المحفوظة.', 'You have reached the limit of saved pledges.');
      keep('pledge-name');
      return t('ما اسمك أو اسم حلقتك؟ (أرسل «إلغاء» للتوقف)', 'What is your name or circle name? (send "cancel" to stop)');
    }
    if (store && is(text, 'my pledges', 'عهودي')) { const mine = store.of(who); return mine.length ? numbered(mine.map((p) => `${p.date} · ${catalogue.plan.products[p.product][lang]} · ${p.line}`)) : t('لا توجد عهود محفوظة.', 'You have no saved pledges.'); }
    if (store && is(text, 'delete my data', 'احذف بياناتي')) { keep('delete-confirm'); return t(`سيُحذف ${store.of(who).length} من عهودك نهائيًا. أرسل «نعم» للتأكيد.`, `This permanently deletes your ${store.of(who).length} saved pledge(s). Send "yes" to confirm.`); }

    const query = starts(text, 'search', 'ابحث عن', 'ابحث');
    // A short sentence that names an action starts that action; each one still asks before saving anything.
    const said = text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    if (query === null && said.length > 1 && said.length <= 8) {
      if (said.some((w) => ['pledge', 'عهد', 'العهد', 'عهدا'].includes(w))) return reply(who, t('عهد', 'pledge'), options);
      if (said.some((w) => ['plan', 'خطه', 'الخطه'].includes(w))) return reply(who, t('خطة', 'plan'), options);
    }
    if (query === null) {
      const hits = findServices(input);
      if (hits.length) return `${hits.map(serviceLine).join('\n')}`;
    }
    const q = query === null ? input : input.replace(/^\S+(\s+عن)?\s*/, '');
    const found = searchBook(q, lang);
    if (found.length) return `${t('من الكتاب:', 'From the book:')}\n${found.map((h) => `• ${h.heading}\n  …${h.excerpt}…\n  ${h.url}`).join('\n')}`;
    return `${t('لم أجد ذلك.', 'I did not find that.')}\n\n${menu()}`;
  };
}
