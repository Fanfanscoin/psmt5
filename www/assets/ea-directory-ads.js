(function () {
  const top = document.querySelector('[data-zos-ad-top]');
  const floating = document.querySelector('[data-zos-ad-float]');
  if (!top || !floating) return;
  const locale = top.getAttribute('data-locale') || 'en';
  const messages = {
    'zh-CN': ['磐石自有 EA · 免费试用 7 天', '仅磐石量化自有 EA 可申请 7 天试用；本资料库的 MQL5 第三方产品不在试用范围内。Telegram：@Fanfans555', '试用磐石自有 EA，联系 @Fanfans555'],
    'en': ['Panshi EAs · Free 7-day trial', 'Only Panshi Quant EAs are eligible. The third-party MQL5 products in this directory are not part of this trial. Telegram: @Fanfans555', 'Try a Panshi EA: @Fanfans555'],
    'zh-Hant': ['磐石自有 EA · 免費試用 7 天', '僅磐石量化自有 EA 可申請 7 天試用；本資料庫的 MQL5 第三方產品不在範圍內。Telegram：@Fanfans555', '試用磐石自有 EA：@Fanfans555'],
    'ja': ['PanshiのEA · 7日間無料', '7日間試用はPanshi Quantの自社EAのみが対象です。この一覧にあるMQL5の第三者EAは含まれません。Telegram：@Fanfans555', 'PanshiのEAを試す：@Fanfans555'],
    'de': ['Panshi-EAs · 7 Tage testen', 'Der 7-Tage-Test gilt nur für Panshi Quant EAs. Die MQL5-Drittprodukte dieses Verzeichnisses sind nicht enthalten. Telegram: @Fanfans555', 'Panshi-EA testen: @Fanfans555'],
    'pt-BR': ['EAs Panshi · 7 dias grátis', 'O teste de 7 dias vale apenas para EAs da Panshi Quant. Os produtos MQL5 de terceiros deste diretório não estão incluídos. Telegram: @Fanfans555', 'Teste um EA Panshi: @Fanfans555'],
    'es': ['EAs Panshi · 7 días gratis', 'La prueba de 7 días solo cubre EA de Panshi Quant. Los productos MQL5 de terceros de este directorio no están incluidos. Telegram: @Fanfans555', 'Prueba un EA Panshi: @Fanfans555']
  };
  const copy = messages[locale] || messages.en;
  if (document.querySelector('.ea-catalog-list')) {
    copy[1] = {
      'zh-CN': '本页是第三方 EA 名称线索，未经原厂、授权或收益核实。仅磐石自有 EA 可申请 7 天试用。Telegram：@Fanfans555',
      'en': 'These third-party EA names are unverified research leads. Only Panshi Quant EAs are eligible for the 7-day trial. Telegram: @Fanfans555',
      'zh-Hant': '本頁是未核實原廠、授權或收益的第三方 EA 線索。7 天試用僅限磐石自有 EA。Telegram：@Fanfans555',
      'ja': 'ここにある第三者EA名は未確認の調査候補です。7日間試用はPanshi Quantの自社EAのみです。Telegram：@Fanfans555',
      'de': 'Diese EA-Namen sind ungeprüfte Recherchehinweise. Der 7-Tage-Test gilt nur für Panshi Quant EAs. Telegram: @Fanfans555',
      'pt-BR': 'Estes nomes de EA de terceiros ainda não foram verificados. O teste de 7 dias vale apenas para EAs Panshi. Telegram: @Fanfans555',
      'es': 'Estos nombres de EA de terceros aún no se han verificado. La prueba de 7 días solo cubre EA Panshi. Telegram: @Fanfans555'
    }[locale] || copy[1];
  }
  top.querySelector('[data-ad-title]').textContent = copy[0];
  top.querySelector('[data-ad-body]').textContent = copy[1];
  floating.querySelector('[data-ad-short]').textContent = copy[2];
  top.setAttribute('aria-label', copy[0]);
  floating.setAttribute('aria-label', copy[0]);
})();
