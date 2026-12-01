import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { salesWhatsAppUrlFor } from '../../config/sales.config';
import { gaEvent, trackWhatsAppClick } from '../../core/analytics';
import { HolidayLightsComponent } from '../../core/holiday/holiday-lights.component';
import { HolidayPopupComponent } from '../../core/holiday/holiday-popup.component';
import { HolidaySnowComponent } from '../../core/holiday/holiday-snow.component';
import { HolidayService } from '../../core/holiday/holiday.service';
import { LangService } from '../../core/i18n/lang.service';
import { SITE_URL, SeoService } from '../../core/seo.service';
import { ExpensesGuideComponent } from '../demo/guide/expenses-guide.component';
import { LANDING_LANGS, LandingContent, WaSource, buildWhatsAppMessage, landingContent } from './landing.content';

// Página pública de inicio: español en «/», portugués en «/pt/» e inglés en «/en/» (mismo diseño, textos de landing.content.ts).
// Es lo que ve Google y quien llega por primera vez: qué es Expenses, qué hace y cómo probarlo.
// Se prerenderiza al compilar, así el contenido ya viene escrito en el HTML.
@Component({
  standalone: true,
  selector: 'app-home-landing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ExpensesGuideComponent, HolidayLightsComponent, HolidaySnowComponent, HolidayPopupComponent],
  host: { '(click)': 'trackClick($event)', '(document:click)': 'closeLangMenu($event)' },
  template: `
    <a class="skip" [routerLink]="t.path" fragment="contenido">{{ t.nav.skip }}</a>
    @if (offer(); as o) {
      <div class="lang-bar">
        <a [routerLink]="o.path" [attr.hreflang]="o.code" [attr.lang]="o.code" (click)="pick(o.code)">{{ o.hint }} <span aria-hidden="true">→</span></a>
        <button type="button" (click)="offer.set(null)" [attr.aria-label]="t.nav.close">×</button>
      </div>
    }
    <div class="hd-wrap"><header class="hd">
      <a [routerLink]="t.path" class="brand" [attr.aria-label]="t.brandAria">
        <img src="/brand/expenses-icon.svg" alt="" width="34" height="23" />
        <b translate="no">EXPENSES</b>
      </a>
      <nav [attr.aria-label]="t.navAria">
        <a [routerLink]="t.path" fragment="funciones">{{ t.nav.features }}</a>
        <a [routerLink]="t.path" fragment="perfiles">{{ t.nav.profiles }}</a>
        <a [routerLink]="t.path" fragment="planes">{{ t.nav.plans }}</a>
        <a [routerLink]="t.path" fragment="preguntas">{{ t.nav.faq }}</a>
      </nav>
      <div class="hd-act">
        <details class="menu-dd">
          <summary [attr.aria-label]="t.nav.menu"><span aria-hidden="true">☰</span> <span class="menu-txt">{{ t.nav.menu }}</span></summary>
          <div class="lang-menu">
            <a [routerLink]="t.path" fragment="funciones">{{ t.nav.features }}</a>
            <a [routerLink]="t.path" fragment="perfiles">{{ t.nav.profiles }}</a>
            <a [routerLink]="t.path" fragment="planes">{{ t.nav.plans }}</a>
            <a [routerLink]="t.path" fragment="preguntas">{{ t.nav.faq }}</a>
          </div>
        </details>
        <details class="lang-dd">
          <summary [attr.aria-label]="t.langAria"><span class="globe" aria-hidden="true">🌐</span> {{ t.lang.toUpperCase() }} <span class="caret" aria-hidden="true">▾</span></summary>
          <div class="lang-menu">
            @for (l of langs; track l.code) {
              <a [routerLink]="l.path" [class.on]="l.code === t.lang" [attr.hreflang]="l.code" [attr.lang]="l.code" [attr.aria-current]="l.code === t.lang ? 'true' : null" (click)="pick(l.code)">{{ l.label }}</a>
            }
          </div>
        </details>
        <a routerLink="/login" class="btn ghost">{{ t.login }}</a>
        <a routerLink="/explorar" class="btn solid">{{ t.tryDemo }}</a>
      </div>
    </header>
      @if (holiday.active()) { <app-holiday-lights /> }
    </div>

    <main id="contenido" tabindex="-1">
      <div class="hero-bg">
        @if (holiday.active()) { <app-holiday-snow /> }
        <section class="hero">
        <div class="hero-txt">
          <p class="badge"><span>{{ t.hero.badge1 }}</span><strong>{{ t.hero.badge2 }}</strong></p>
          <h1>{{ t.hero.h1 }}</h1>
          <p class="lead">{{ t.hero.lead }}</p>
          <div class="cta">
            @if (whatsapp) {
              <a [href]="wa('hero')" data-wa="hero" class="btn solid big" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">→</span> {{ waLabel('hero') }}</a>
            } @else {
              <a routerLink="/explorar" class="btn solid big"><span aria-hidden="true">→</span> {{ t.hero.ctaActivate }}</a>
            }
            <a routerLink="/explorar" class="watch"><span class="play" aria-hidden="true">▶</span> {{ t.hero.ctaWatch }}</a>
          </div>
          <p class="note"><span class="tick" aria-hidden="true">✓</span> {{ t.hero.note }}</p>
        </div>
        <img class="hero-img" src="/brand/hero-mockup.webp" alt="" width="1096" height="678" fetchpriority="high" />
      </section></div>

      <section class="benefits">
        <div class="benefits-in">
          @for (c of t.why.cards; track c.title) {
            <div class="benefit"><span class="ico" aria-hidden="true">✓</span><span>{{ c.title }}</span></div>
          }
        </div>
        @if (whatsapp) {
          <p class="app-line cta-row"><a [href]="wa('morosidad')" data-wa="morosidad" class="btn solid big" target="_blank" rel="noopener noreferrer">{{ waLabel('morosidad') }}</a></p>
        }
      </section>

      <section class="sec" id="funciones">
        <h2>{{ t.featuresSec.h2 }}</h2>
        <p class="sub">{{ t.featuresSec.sub }}</p>
        <div class="grid4">
          @for (f of t.featuresSec.items; track f.title; let i = $index) {
            <article class="card feat"><span class="ico" aria-hidden="true">{{ i + 1 }}</span><h3>{{ f.title }}</h3><p>{{ f.text }}</p></article>
          }
        </div>
        <p class="app-line">
          <a routerLink="/explorar" class="btn line big">{{ t.hero.ctaDemo }}</a>
          @if (whatsapp) {
            <a [href]="wa('expensas')" data-wa="expensas" class="btn solid big" target="_blank" rel="noopener noreferrer">{{ waLabel('expensas') }}</a>
          }
        </p>
      </section>

      <section class="sec alt" id="perfiles">
        <h2>{{ t.profilesSec.h2 }}</h2>
        <p class="sub">{{ t.profilesSec.sub }}</p>
        <div class="grid3">
          @for (p of t.profilesSec.items; track p.title; let i = $index) {
            <article class="card">
              <span class="tag">{{ p.where }}</span>
              <h3>{{ p.title }}</h3>
              <ul>
                @for (it of p.items; track it) { <li>{{ it }}</li> }
              </ul>
              @if (i === 0 && whatsapp) {
                <a class="btn line admin-cta" [href]="wa('admin')" data-wa="admin" target="_blank" rel="noopener noreferrer">{{ waLabel('admin') }}</a>
              }
            </article>
          }
        </div>
        <p class="app-line">
          <a href="/downloads/expenses.apk" download="Expenses.apk" class="btn line">{{ t.profilesSec.downloadApp }}</a>
          <a routerLink="/explorar" class="btn line">{{ t.profilesSec.seeDemo }}</a>
          @if (whatsapp) {
            <a [href]="wa('app')" data-wa="app" class="btn solid" target="_blank" rel="noopener noreferrer">{{ waLabel('app') }}</a>
          }
        </p>
      </section>

      <section class="sec">
        <h2>{{ t.start.h2 }}</h2>
        <ol class="steps">
          @for (s of t.start.steps; track s.title) {
            <li><b>{{ s.title }}</b><span>{{ s.text }}</span></li>
          }
        </ol>
      </section>

      <section class="sec alt" id="planes">
        <h2>{{ t.plans.h2 }}</h2>
        <p class="sub">{{ t.plans.sub }}</p>
        <div class="grid3">
          @for (c of t.plans.cards; track c.title) {
            <article class="card"><h3>{{ c.title }}</h3><p>{{ c.text }}</p></article>
          }
        </div>
        <p class="sub plans-note">{{ t.plans.note }}</p>
        <p class="app-line">
          @if (whatsapp) { <a [href]="wa('promo')" data-wa="promo" class="btn solid big" target="_blank" rel="noopener noreferrer">{{ waLabel('promo') }}</a> }
        </p>
      </section>

      <section class="sec" id="preguntas">
        <h2>{{ t.faqH2 }}</h2>
        <div class="faq">
          @for (q of t.faqs; track q.question) {
            <details>
              <summary>{{ q.question }}</summary>
              <p>{{ q.answer }}</p>
            </details>
          }
        </div>
      </section>

      <section class="sec alt" id="contacto">
        <h2>{{ t.contact.h2 }}</h2>
        <p class="sub">{{ t.contact.sub }}</p>
        <div class="reach-card">
          <div data-reach-form="f92951b9-bf01-4300-abf5-c8584c37643e"></div>
        </div>
      </section>

      <section class="final">
        <h2>{{ t.final.h2 }}</h2>
        <p>{{ t.final.text }}</p>
        <div class="cta center">
          <a routerLink="/explorar" class="btn white big">{{ t.final.ctaDemo }}</a>
          @if (whatsapp) { <a [href]="wa('general')" data-wa="general" class="btn outw big" target="_blank" rel="noopener noreferrer">{{ waLabel('general') }}</a> }
        </div>
      </section>
    </main>

    <footer class="ft">
      <div>
        <b translate="no">EXPENSES</b>
        <p>{{ t.footer.tagline }}</p>
      </div>
      <nav [attr.aria-label]="t.footerNavAria">
        <a routerLink="/explorar">{{ t.footer.demo }}</a>
        <a routerLink="/login">{{ t.footer.login }}</a>
        <a href="/downloads/expenses.apk" download="Expenses.apk">{{ t.footer.app }}</a>
        <a href="https://www.linkedin.com/company/expensespy/home/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a routerLink="/privacidad">{{ t.footer.privacy }}</a>
        <a routerLink="/terminos">{{ t.footer.terms }}</a>
        @for (l of langs; track l.code) {
          @if (l.code !== t.lang) {
            <a [routerLink]="l.path" [attr.hreflang]="l.code" [attr.lang]="l.code" (click)="pick(l.code)">{{ l.label }}</a>
          }
        }
      </nav>
      <small>© {{ year }} Expenses · expenses.com.py</small>
    </footer>
    @if (whatsapp) {
      <a class="wa-float" [href]="wa('general')" data-wa="flotante" target="_blank" rel="noopener noreferrer" [attr.aria-label]="t.wa.floatLabel">
        <svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
        <span class="wa-txt">{{ t.wa.floatLabel }}</span>
      </a>
    }
    @defer (on idle) {
      <app-expenses-guide corner="left" [showDemoLink]="true" />
    }
    @if (showHolidayPopup) {
      @defer (on idle) {
        <app-holiday-popup [lang]="t.lang" [ctaHref]="wa('promo')" [ctaLabel]="waLabel('promo')" />
      }
    }
  `,
  styles: [
    `
      :host { display: block; color: var(--ex-ink, #16324a); font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #fff; line-height: 1.55; }
      a { text-decoration: none; color: inherit; }
      main:focus { outline: none; }
      .skip { position: absolute; left: 0.5rem; top: -4rem; z-index: 60; padding: 0.6rem 1rem; background: #11364a; color: #fff; border-radius: 0.5rem; font-weight: 700; }
      .skip:focus { top: 0.5rem; }
      h1, h2, h3 { color: #11364a; line-height: 1.2; margin: 0; text-wrap: balance; }
      .lang-bar { display: flex; justify-content: center; align-items: center; gap: 0.8rem; padding: 0.45rem 1rem; background: #11364a; color: #fff; font-size: 0.85rem; font-weight: 600; }
      .lang-bar button { background: none; border: 0; color: #cfe3ee; font-size: 1.1rem; cursor: pointer; line-height: 1; }
      .hd { display: flex; align-items: center; gap: 1.5rem; padding: 0.9rem 1.5rem; max-width: 1180px; margin: 0 auto; }
      .hd-wrap { position: sticky; top: 0; z-index: 40; background: #fff; border-bottom: 1px solid #e3edf4; }
      .brand { display: flex; align-items: center; gap: 0.5rem; letter-spacing: 0.08em; min-height: 44px; }
      .hd nav { display: flex; gap: 1.4rem; margin-left: 1rem; font-size: 0.92rem; font-weight: 600; color: #11364a; }
      .hd nav a { display: inline-flex; align-items: center; min-height: 44px; }
      .hd nav a:hover { color: #0f6f9a; }
      .hd-act { margin-left: auto; display: flex; gap: 0.5rem; align-items: center; }
      .lang-dd, .menu-dd { position: relative; }
      .menu-dd { display: none; }
      .hd-act .btn { white-space: nowrap; }
      .lang-dd summary, .menu-dd summary { list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: 0.35rem; min-height: 44px; padding: 0.5rem 0.75rem; border: 1.5px solid #cfe3ee; border-radius: 0.7rem; font-size: 0.82rem; font-weight: 800; letter-spacing: 0.04em; color: #4a6270; user-select: none; }
      .lang-dd summary::-webkit-details-marker, .menu-dd summary::-webkit-details-marker { display: none; }
      .lang-dd summary:hover, .lang-dd[open] summary, .menu-dd summary:hover, .menu-dd[open] summary { background: #eef6fb; }
      .lang-dd .caret { font-size: 0.7rem; }
      .lang-menu { position: absolute; right: 0; top: calc(100% + 0.35rem); z-index: 30; min-width: 9.5rem; display: grid; padding: 0.3rem; background: #fff; border: 1px solid #dbe6ef; border-radius: 0.7rem; box-shadow: 0 12px 28px rgba(17, 54, 74, 0.16); }
      .lang-menu a { display: flex; align-items: center; min-height: 44px; padding: 0.5rem 0.7rem; border-radius: 0.5rem; font-size: 0.9rem; font-weight: 600; color: #16324a; }
      .lang-menu a:hover { background: #eef6fb; }
      .lang-menu a.on { background: #0f6f9a; color: #fff; }
      .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0.55rem 1.1rem; border-radius: 0.7rem; font-weight: 700; font-size: 0.9rem; border: 1.5px solid transparent; cursor: pointer; transition: background 0.15s, transform 0.15s; }
      .btn:hover { transform: translateY(-1px); }
      .btn, summary { touch-action: manipulation; }
      a:focus-visible, summary:focus-visible, button:focus-visible { outline: 3px solid #0f6f9a; outline-offset: 2px; border-radius: 0.4rem; }
      .btn.solid:focus-visible, .final a:focus-visible { outline-color: #f59e0b; }
      .btn.solid { background: #22a447; color: #fff; box-shadow: 0 6px 16px rgba(34, 164, 71, 0.3); border-radius: 999px; }
      .btn.solid:hover { background: #1b8a3a; }
      .btn.ghost { color: #0f6f9a; border-color: #cfe3ee; }
      .btn.ghost:hover { background: #eef6fb; }
      .btn.line { color: #0f6f9a; border-color: #0f6f9a; background: #fff; }
      .btn.line:hover { background: #eef6fb; }
      .btn.white { background: #fff; color: #11364a; }
      .btn.white:hover { background: #e6f4f6; }
      .btn.outw { color: #fff; border-color: #fff; }
      .btn.outw:hover { background: rgba(255, 255, 255, 0.14); }
      .btn.big { padding: 0.85rem 1.5rem; font-size: 1rem; }
      .hero-bg { background: linear-gradient(100deg, rgba(11, 42, 91, 0.92) 0%, rgba(14, 63, 134, 0.72) 50%, rgba(14, 63, 134, 0.15) 100%), url('/brand/hero-edificio.webp') center right / cover no-repeat; position: relative; }
      .hero-txt { display: flex; flex-direction: column; align-items: flex-start; }
      .hero-txt h1, .hero-txt .lead { color: #fff; }
      .hero { position: relative; z-index: 1; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 2.5rem; align-items: center; max-width: 1180px; margin: 0 auto; padding: 4.5rem 1.5rem 5rem; }
      .badge { margin: 0 0 1.4rem; padding: 0.7rem 1.4rem 0.9rem; background: #22a447; color: #fff; border-radius: 1rem; text-align: center; line-height: 1; box-shadow: 0 10px 26px rgba(0, 0, 0, 0.3); text-transform: uppercase; font-weight: 800; }
      .badge span { display: block; font-size: clamp(1.4rem, 3.4vw, 2.2rem); color: #0b2a5b; letter-spacing: 0.01em; }
      .badge strong { display: block; margin-top: 0.15rem; font-size: clamp(2.6rem, 6.6vw, 4.4rem); letter-spacing: -0.02em; }
      .hero-txt h1 { font-size: clamp(1.9rem, 3.6vw, 2.7rem); margin: 0 0 1rem; }
      .hero-txt .lead { font-size: 1.15rem; color: #fff; }
      .hero .btn.big { gap: 0.6rem; padding: 0.95rem 1.8rem; font-size: 1.05rem; }
      .watch { display: inline-flex; align-items: center; gap: 0.6rem; min-height: 44px; color: #fff; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
      .watch .play { display: grid; place-items: center; width: 2rem; height: 2rem; border: 2px solid #fff; border-radius: 50%; font-size: 0.7rem; padding-left: 2px; }
      .note { display: flex; align-items: center; gap: 0.5rem; margin: 1.1rem 0 0; color: #fff; font-size: 0.95rem; }
      .tick { display: grid; place-items: center; width: 1.3rem; height: 1.3rem; border-radius: 50%; background: #fff; color: #22a447; font-size: 0.8rem; font-weight: 800; }
      .hero-img { width: 100%; height: auto; display: block; filter: drop-shadow(0 24px 36px rgba(0, 0, 0, 0.4)); }
      h1 { font-size: clamp(2.2rem, 4.8vw, 3.6rem); font-weight: 800; margin: 0.7rem 0 1rem; letter-spacing: -0.02em; }
      .lead { font-size: 1.12rem; color: #fff; margin: 0 0 1.6rem; max-width: 36rem; }
      .cta { display: flex; gap: 0.8rem; flex-wrap: wrap; }
      .cta.center { justify-content: center; }
      .benefits { background: #f1f6fb; color: #11364a; font-weight: 700; }
      .benefits-in { display: grid; grid-template-columns: repeat(3, 1fr); max-width: 1180px; margin: 0 auto; }
      .benefit { display: flex; align-items: center; gap: 0.9rem; padding: 1.3rem 1.5rem; }
      .benefit + .benefit { border-left: 1px solid #d7e3ee; }
      .benefits .ico { flex: none; width: 40px; height: 40px; border-radius: 50%; background: #1a5fb4; color: #fff; display: grid; place-items: center; }
      .sec { padding: 5rem 1.5rem; max-width: 1180px; margin: 0 auto; }
      .sec.alt { max-width: none; background: #f4f9fc; }
      .sec.alt > * { max-width: 1180px; margin-left: auto; margin-right: auto; }
      .sec h2 { font-size: clamp(1.6rem, 3.2vw, 2.4rem); font-weight: 800; text-align: center; letter-spacing: -0.015em; }
      .sub { text-align: center; color: #4a6270; font-size: 1.05rem; margin: 0.8rem auto 2.5rem; max-width: 40rem; }
      .plans-note { margin: 1.5rem auto 0; }
      .grid3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
      .grid4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem; }
      .card { position: relative; background: #fff; border: 1px solid #dbe6ef; border-radius: 1rem; padding: 1.5rem; box-shadow: 0 1px 2px rgba(17, 54, 74, 0.04); transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s; }
      .alt .card { border-color: #e1ebf2; }
      .feat { text-align: center; border-color: #dbe6ef; border-radius: 0.9rem; }
      .feat h3 { text-align: center; }
      .feat .ico { width: 40px; height: 40px; margin: 0 auto 0.7rem; border-radius: 50%; background: #1a5fb4; color: #fff; font-weight: 800; display: grid; place-items: center; }
      .card h3 { font-size: 1.05rem; margin-bottom: 0.4rem; }
      .card p { margin: 0; color: #4a6270; font-size: 0.93rem; }
      .card ul { margin: 0.6rem 0 0; padding-left: 1.1rem; color: #4a6270; font-size: 0.92rem; }
      .tag { display: inline-block; font-size: 0.82rem; font-weight: 700; color: #0b6f69; margin-bottom: 0.5rem; }
      .app-line { display: flex; justify-content: center; gap: 0.8rem; flex-wrap: wrap; margin: 2rem auto 0; }
      .steps { list-style: none; counter-reset: s; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; padding: 0; margin: 2rem 0 0; }
      .steps li { counter-increment: s; background: transparent; border: 0; border-radius: 1rem; padding: 1.5rem; display: grid; gap: 0.3rem; text-align: center; justify-items: center; }
      .steps li::before { content: counter(s); width: 2.4rem; height: 2.4rem; margin-bottom: 0.4rem; border-radius: 50%; background: #22a447; box-shadow: 0 6px 14px rgba(34, 164, 71, 0.25); color: #fff; font-weight: 800; display: grid; place-items: center; }
      .steps span { color: #4a6270; font-size: 0.93rem; }
      .faq { max-width: 52rem; margin: 2rem auto 0; }
      .faq details { border-bottom: 1px solid #dbe6ef; }
      .faq summary { cursor: pointer; padding: 1rem 2rem 1rem 0; font-weight: 700; list-style: none; position: relative; }
      .faq summary::-webkit-details-marker { display: none; }
      .faq summary::after { content: '+'; position: absolute; right: 0.3rem; top: 50%; transform: translateY(-50%); font-size: 1.4rem; font-weight: 400; color: #0f6f9a; }
      .faq details[open] summary::after { content: '–'; }
      .faq details p { margin: 0 0 1rem; color: #4a6270; }
      .reach-card { max-width: 34rem; margin: 0 auto; padding: 1.6rem; background: #fff; border: 1px solid #dbe6ef; border-radius: 1.2rem; box-shadow: 0 24px 50px rgba(17, 54, 74, 0.1); min-height: 680px; }
      .final { position: relative; overflow: hidden; text-align: center; padding: 5rem 1.5rem; max-width: 1180px; margin: 2rem auto; border-radius: 1.2rem; background: linear-gradient(100deg, #0b2a5b, #0e3f86); color: #fff; }
      .final .btn.white { background: #22a447; color: #fff; }
      .final .btn.white:hover { background: #1b8a3a; }
      .final::after { display: none; content: ''; position: absolute; right: -8rem; top: -8rem; width: 26rem; height: 26rem; border-radius: 50%; background: radial-gradient(circle, rgba(92, 195, 106, 0.28), rgba(92, 195, 106, 0) 70%); pointer-events: none; }
      .final > * { position: relative; z-index: 1; }
      .final h2 { color: #fff; font-size: clamp(1.5rem, 3vw, 2.1rem); }
      .final p { max-width: 38rem; margin: 0.8rem auto 1.6rem; color: #e6f4f6; }
      .ft { display: grid; gap: 0.4rem; max-width: none; margin: 0; padding: 2rem max(1.5rem, calc((100vw - 1180px) / 2)); font-size: 0.9rem; border-top: 0; background: #0b2a5b; color: #fff; }
      .ft p { margin: 0.2rem 0 0; color: #bcd0e6; }
      .ft nav { display: flex; flex-wrap: wrap; column-gap: 1.4rem; font-weight: 600; color: #fff; }
      .ft nav a { display: flex; align-items: center; min-height: 44px; color: #fff; }
      .ft small { color: #bcd0e6; }
      .wa-float { position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 35; display: inline-flex; align-items: center; gap: 0.6rem; min-height: 56px; padding: 0 1.3rem 0 1rem; border-radius: 999px; background: #25d366; color: #fff; font-weight: 800; font-size: 0.95rem; box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28); animation: wa-pulse 6s ease-in-out 3s infinite; }
      .wa-float:hover { background: #1ebe5b; }
      .wa-float:focus-visible { outline-color: #11364a; }
      .wa-ico { width: 28px; height: 28px; flex: none; }
      .cta-row { margin: 0 auto; padding: 0 1.5rem 1.6rem; }
      .admin-cta { margin-top: 1rem; }
      @keyframes wa-pulse { 0%, 88%, 100% { box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28), 0 0 0 0 rgba(37, 211, 102, 0); } 94% { box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28), 0 0 0 14px rgba(37, 211, 102, 0.25); } }
      @media (prefers-reduced-motion: reduce) { .card, .btn { transition: none; } .card:hover, .btn:hover { transform: none; } .wa-float { animation: none; } }
      @media (max-width: 860px) {
        .benefits-in { grid-template-columns: 1fr; }
        .benefit + .benefit { border-left: 0; }
        .final { margin: 1.5rem 1rem; }
        .hero { padding: 2rem 1.5rem 3rem; }
        .sec { padding: 3.5rem 1.5rem; }
        .wa-float { right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom)); width: 56px; padding: 0; justify-content: center; }
        .wa-txt { display: none; }
        .ft { padding-bottom: 5rem; }
        .hero { grid-template-columns: 1fr; padding-top: 1.5rem; }
        .hd nav { display: none; }
        .menu-dd { display: block; }
        .hd-act .ghost { display: none; }
      }
      @media (max-width: 480px) {
        .reach-card { min-height: 780px; }
        .hd { gap: 0.6rem; padding: 0.7rem 1rem; }
        .hd-act { gap: 0.4rem; }
        .hd-act .btn { padding: 0.5rem 0.75rem; font-size: 0.85rem; }
        .lang-dd .globe, .menu-dd .menu-txt { display: none; }
        .brand { letter-spacing: 0.04em; }
        .brand b { font-size: 0.9rem; }
      }
    `
  ]
})

export class HomeComponent {
  private readonly seo = inject(SeoService);
  private readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly langs = LANDING_LANGS;

  // El idioma viene de la ruta: «/» es español y «/pt/» es portugués (data: { lang: 'pt' }).
  readonly t: LandingContent = landingContent(inject(ActivatedRoute).snapshot.data['lang']);
  // Enlace de WhatsApp por origen (cada botón lleva un mensaje y una etiqueta propios). null si no hay número configurado.
  wa(source: WaSource): string | null { return salesWhatsAppUrlFor(buildWhatsAppMessage(this.t, source)); }
  waLabel(source: WaSource): string { return this.t.wa.topics[source].label; }
  readonly whatsapp = this.wa('general');
  readonly year = new Date().getFullYear();
  // Aviso discreto (no una redirección automática, que perjudica al buscador) para quien navega con el celular o el
  // navegador en otro de los tres idiomas y llegó a una versión distinta.
  readonly offer = signal<(typeof LANDING_LANGS)[number] | null>(null);

  // El desplegable de idioma se cierra al tocar fuera de él.
  closeLangMenu(event: Event): void {
    const menus = (this.host.nativeElement as HTMLElement).querySelectorAll('details.lang-dd, details.menu-dd');
    menus.forEach((menu) => {
      if (!menu.contains(event.target as Node)) menu.removeAttribute('open');
    });
  }

  // Quien elige un idioma con el selector lo conserva en el resto del sitio (login, demostración).
  pick(code: LandingContent['lang']): void {
    this.lang.choose(code);
  }

  // Mide los clics que importan para ventas: WhatsApp (contacto) y entrada a la demostración.
  trackClick(event: Event): void {
    const link = (event.target as HTMLElement | null)?.closest?.('a');
    // Al elegir una sección en el menú del celular, el menú se cierra.
    link?.closest('details.menu-dd')?.removeAttribute('open');
    const href = link?.getAttribute('href') ?? '';
    if (href.includes('wa.me')) trackWhatsAppClick({ placement: 'landing', language: this.t.lang, contactType: link?.getAttribute('data-wa') ?? 'general' });
    else if (href.startsWith('/explorar')) gaEvent('demo_click', { language: this.t.lang });
  }

  readonly holiday = inject(HolidayService);
  readonly showHolidayPopup: boolean = false;

  constructor() {
    const t = this.t;

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.showHolidayPopup = this.holiday.claimPopup();
      // Si se sale de la portada antes de que el popup aparezca, el asistente no queda esperándolo.
      inject(DestroyRef).onDestroy(() => this.holiday.popupPending.set(false));
      const chosen = this.lang.chosen();
      if (chosen && chosen !== t.lang && t.lang === 'es') {
        // Quien ya eligió otro idioma y vuelve a la raíz «/» pasa a su versión (el buscador no tiene elección guardada, así que ve la de siempre).
        const target = LANDING_LANGS.find((l) => l.code === chosen)?.path ?? '/';
        void this.router.navigateByUrl(target.length > 1 ? target.replace(/\/$/, '') : target, { replaceUrl: true });
      } else if (!chosen) {
        const wanted = this.lang.browserLang();
        this.offer.set(wanted && wanted !== t.lang ? (LANDING_LANGS.find((l) => l.code === wanted) ?? null) : null);
      }
    }

    // El resto de la visita (login, demostración) sigue en el idioma de esta portada.
    this.lang.follow(t.lang);

    this.seo.set({
      title: t.seoTitle,
      description: t.seoDescription,
      path: t.path,
      lang: t.htmlLang,
      ogLocale: t.ogLocale,
      alternates: [...LANDING_LANGS.map((l) => ({ hreflang: l.code as string, path: l.path })), { hreflang: 'x-default', path: '/' }],
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Expenses',
          url: SITE_URL + '/',
          logo: SITE_URL + '/favicon.svg',
          sameAs: ['https://www.linkedin.com/company/expensespy/home/'],
          contactPoint: { '@type': 'ContactPoint', telephone: '+595986645450', contactType: 'sales', areaServed: 'PY', availableLanguage: ['es', 'pt', 'en'] }
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Expenses',
          url: SITE_URL + t.path,
          inLanguage: t.lang === 'es' ? 'es-PY' : t.lang
        },
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Expenses',
          description: t.jsonLdDescription,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web, Android',
          inLanguage: t.lang === 'es' ? 'es-PY' : t.lang,
          url: SITE_URL + t.path,
          areaServed: { '@type': 'Country', name: t.areaServed },
          featureList: t.featuresSec.items.map((f) => f.title)
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          inLanguage: t.lang === 'es' ? 'es-PY' : t.lang,
          mainEntity: t.faqs.map((q) => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } }))
        }
      ]
    });
  }
}
