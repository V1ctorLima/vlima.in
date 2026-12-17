import * as React from "react"

import Layout from "../components/Layout"
import Seo from "../components/Seo"
import { localePath, swapLang, t } from "../i18n"

const BODY = {
  en: (
    <>
        <div className="prose">
          <p>
            <em>Last updated: December 16, 2026</em>
          </p>

          <p>
            This Privacy Policy applies to this website, <strong>vlima.in</strong>, and to all applications developed and published by <strong>Victor Lima</strong> ("I", "me", or "my") on the Google Play Store and Apple App Store. It describes how I handle information in connection with both.
          </p>

          <h2>This Website</h2>

          <p>
            This blog does not use cookies, does not show ads and does not track you across other sites. There are no accounts, comments or forms, so I never ask for your name or email here.
          </p>

          <p>
            To know which posts are read, I use <a href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener noreferrer">Cloudflare Web Analytics</a>, which counts page views without cookies, without storing anything on your device and without building a profile of you. It records aggregate figures such as the page visited, the referring site, country, browser and device type, and page load times. Cloudflare also delivers this site and, like any web server, briefly processes your IP address to serve and protect it. This is covered by <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare's Privacy Policy</a>.
          </p>

          <p>
            The only thing this site stores in your browser is your light or dark theme choice, saved in local storage so the page looks the way you picked it. It never leaves your device.
          </p>

          <h2>Apps</h2>

          <h3>Information I Do Not Collect</h3>

          <p>
            My apps are designed with privacy in mind. By default, I do not collect, store, or share any personally identifiable information (PII) from users. This includes:
          </p>

          <ul>
            <li>Name, email address, or contact information</li>
            <li>Location data</li>
            <li>Device identifiers</li>
            <li>Usage data or analytics</li>
            <li>Financial or payment information</li>
          </ul>

          <h3>Third-Party Services</h3>

          <p>
            Some apps may integrate third-party services (such as analytics providers, advertising networks, or platform APIs). When used, these services may collect data subject to their own privacy policies. I will clearly disclose any such integrations within the specific app's description or in-app documentation.
          </p>

          <p>Common third-party services that may be used include:</p>

          <ul>
            <li><strong>Google Play Services</strong> — subject to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google's Privacy Policy</a></li>
            <li><strong>Apple Services</strong> — subject to <a href="https://www.apple.com/legal/privacy/" target="_blank" rel="noopener noreferrer">Apple's Privacy Policy</a></li>
          </ul>

          <h3>Permissions</h3>

          <p>
            Some apps may request device permissions (e.g., camera, storage, internet access) solely to provide core functionality. These permissions are never used to collect or transmit personal data beyond what is necessary for the app to work.
          </p>

          <h2>Children's Privacy</h2>

          <p>
            My apps are not directed at children under the age of 13. I do not knowingly collect personal information from children. If you believe a child has provided personal information through one of my apps, please contact me so I can address it promptly.
          </p>

          <h2>Security</h2>

          <p>
            I take reasonable precautions to protect any data processed by this site or my apps. However, no method of electronic storage or transmission is 100% secure, and I cannot guarantee absolute security.
          </p>

          <h2>Changes to This Policy</h2>

          <p>
            I may update this Privacy Policy from time to time. Any changes will be reflected by the "Last updated" date at the top of this page. Continued use of this site or my apps after changes are posted constitutes acceptance of the updated policy.
          </p>

          <h2>Contact</h2>

          <p>
            If you have any questions or concerns about this Privacy Policy, feel free to contact me:
          </p>

          <ul>
            <li>Email: <a href="mailto:me@vlima.in">me@vlima.in</a></li>
          </ul>
        </div>
    </>
  ),
  pt: (
    <>
        <div className="prose">
          <p>
            <em>Última atualização: 16 de dezembro de 2026</em>
          </p>

          <p>
            Esta Política de Privacidade vale para este site, <strong>vlima.in</strong>, e para todos os aplicativos desenvolvidos e publicados por <strong>Victor Lima</strong> ("eu") na Google Play Store e na Apple App Store. Ela descreve como trato informações em relação aos dois.
          </p>

          <h2>Este site</h2>

          <p>
            Este blog não usa cookies, não mostra anúncios e não rastreia você em outros sites. Não há contas, comentários nem formulários, então nunca peço seu nome ou e-mail aqui.
          </p>

          <p>
            Para saber quais artigos são lidos, uso o <a href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener noreferrer">Cloudflare Web Analytics</a>, que conta visualizações de página sem cookies, sem guardar nada no seu dispositivo e sem montar um perfil seu. Ele registra números agregados como a página visitada, o site de origem, o país, o navegador e o tipo de dispositivo, e o tempo de carregamento. A Cloudflare também entrega este site e, como qualquer servidor web, processa brevemente o seu endereço IP para servi-lo e protegê-lo. Isso é coberto pela <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Política de Privacidade da Cloudflare</a>.
          </p>

          <p>
            A única coisa que este site guarda no seu navegador é a sua escolha de tema claro ou escuro, salva no local storage para a página aparecer do jeito que você escolheu. Ela nunca sai do seu dispositivo.
          </p>

          <h2>Aplicativos</h2>

          <h3>Informações que não coleto</h3>

          <p>
            Meus aplicativos são pensados para a privacidade. Por padrão, não coleto, não guardo e não compartilho nenhuma informação de identificação pessoal dos usuários. Isso inclui:
          </p>

          <ul>
            <li>Nome, e-mail ou informações de contato</li>
            <li>Dados de localização</li>
            <li>Identificadores do dispositivo</li>
            <li>Dados de uso ou analytics</li>
            <li>Informações financeiras ou de pagamento</li>
          </ul>

          <h3>Serviços de terceiros</h3>

          <p>
            Alguns aplicativos podem integrar serviços de terceiros (como provedores de analytics, redes de anúncios ou APIs da plataforma). Quando usados, esses serviços podem coletar dados sujeitos às próprias políticas de privacidade. Vou deixar claro qualquer integração desse tipo na descrição do aplicativo ou na documentação dentro dele.
          </p>

          <p>Serviços de terceiros comuns que podem ser usados:</p>

          <ul>
            <li><strong>Google Play Services</strong>, sujeito à <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Política de Privacidade do Google</a></li>
            <li><strong>Serviços da Apple</strong>, sujeitos à <a href="https://www.apple.com/legal/privacy/" target="_blank" rel="noopener noreferrer">Política de Privacidade da Apple</a></li>
          </ul>

          <h3>Permissões</h3>

          <p>
            Alguns aplicativos podem pedir permissões do dispositivo (por exemplo câmera, armazenamento, acesso à internet) apenas para oferecer as funções principais. Essas permissões nunca são usadas para coletar ou transmitir dados pessoais além do necessário para o aplicativo funcionar.
          </p>

          <h2>Privacidade de crianças</h2>

          <p>
            Meus aplicativos não são direcionados a crianças menores de 13 anos. Não coleto informações pessoais de crianças de forma consciente. Se você acredita que uma criança forneceu informações pessoais por um dos meus aplicativos, fale comigo para eu resolver rapidamente.
          </p>

          <h2>Segurança</h2>

          <p>
            Tomo precauções razoáveis para proteger qualquer dado processado por este site ou pelos meus aplicativos. Ainda assim, nenhum método de armazenamento ou transmissão eletrônica é 100% seguro, e não posso garantir segurança absoluta.
          </p>

          <h2>Mudanças nesta política</h2>

          <p>
            Posso atualizar esta Política de Privacidade de tempos em tempos. Qualquer mudança aparece na data de "Última atualização" no topo desta página. Continuar usando este site ou meus aplicativos depois que as mudanças forem publicadas significa aceitar a política atualizada.
          </p>

          <h2>Contato</h2>

          <p>
            Se tiver dúvidas ou preocupações sobre esta Política de Privacidade, fale comigo:
          </p>

          <ul>
            <li>E-mail: <a href="mailto:me@vlima.in">me@vlima.in</a></li>
          </ul>
        </div>
    </>
  ),
}

const PrivacyPage = ({ location, pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Layout location={location} lang={lang} alternatePath={swapLang("/privacy/", lang === "en" ? "pt" : "en")}>
      <div className="page">
        <p className="eyebrow">{t(lang, "privacy.eyebrow")}</p>
        <h1 className="page-hero__title">{t(lang, "privacy.title")}</h1>
        {BODY[lang]}
      </div>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const lang = pageContext.lang || "en"
  return (
    <Seo
      title={t(lang, "privacy.title")}
      lang={lang}
      pathname={localePath(lang, "/privacy/")}
      alternatePath={swapLang("/privacy/", lang === "en" ? "pt" : "en")}
    />
  )
}

export default PrivacyPage
