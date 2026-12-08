// Einstieg der App. Initialisiert beim Start die Speicher-Schnittstelle;
// startet die App-Hülle mit Antragsformular, Rollen-Umschalter und Zurücksetzen (E01-S2, E01-S3).
// Schrift lokal gebündelt (keine Requests an Dritte): Open Sans, Schnitte 400/600/700
// (Autor-Entscheidung 2026-12-08; 0 ohne Querbalken). Die Subsets hängen per unicode-range an;
// der Browser lädt nur, was die Seite braucht (latin, latin-ext).
import '@fontsource/open-sans/400.css';
import '@fontsource/open-sans/600.css';
import '@fontsource/open-sans/700.css';
import './style.css';
import { starteApp } from './demo/app';
import { createBrowserSpeicher } from './storage/speicher';

export const speicher = createBrowserSpeicher();

starteApp(document, speicher);
