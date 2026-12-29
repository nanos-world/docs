'use strict';

// Crowdin offers component attributes as translatable text, so name="Viewport" comes back translated and the page fails to load its class
// This copies the attributes that are code back from the source pages, and runs after every "crowdin download"

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const I18N = path.join(ROOT, 'i18n');

// The locales "crowdin:sync" downloads, the other folders in i18n are stale and no longer match the source pages
const LOCALES = ['fr', 'pt-BR', 'de', 'zh'];

// The only attributes translators may change, every other one is code ("href" is here because some translations link to the localized page)
const TRANSLATABLE_ATTRIBUTES = ['title', 'description', 'legend', 'label_left', 'label_right', 'href'];

// Fenced code blocks are matched first so the components inside them are left alone
const CODE_BLOCK_OR_COMPONENT = /```[\s\S]*?```|<([A-Z][\w.]*)((?:\s+[\w-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|\{[^}]*\}))?)*)\s*\/?>/g;
const ATTRIBUTE = /([\w-]+)\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\})/g;

// Source folders and the folder of their translations inside i18n/<locale>
const SOURCES = [
	{ source: 'docs', translation: 'docusaurus-plugin-content-docs/current' },
	{ source: 'blog', translation: 'docusaurus-plugin-content-blog' },
	...fs.readdirSync(path.join(ROOT, 'versioned_docs')).map((version) => ({
		source: `versioned_docs/${version}`,
		translation: `docusaurus-plugin-content-docs/${version}`,
	})),
];

function GetCodeAttributes(attributes) {
	return Object.fromEntries([...attributes.matchAll(ATTRIBUTE)]
		.map(([, key, value]) => [key, value])
		.filter(([key]) => !TRANSLATABLE_ATTRIBUTES.includes(key)));
}

function GetComponents(text) {
	return [...text.matchAll(CODE_BLOCK_OR_COMPONENT)]
		.filter(([, name]) => name)
		.map(([, name, attributes]) => ({ name, attributes: GetCodeAttributes(attributes) }));
}

function CountEqualAttributes(a, b) {
	return Object.keys(a).filter((key) => a[key] === b[key]).length;
}

function IsSameComponent(a, b) {
	const count = Object.keys(a.attributes).length;
	return a.name === b.name && count === Object.keys(b.attributes).length && count === CountEqualAttributes(a.attributes, b.attributes);
}

// Returns the source component of each changed translated component, matched by content because translations may reorder a sentence
function MatchChangedComponents(source_components, translated_components, file) {
	const pending_sources = [...source_components];
	const changed = translated_components.filter((component) => {
		const index = pending_sources.findIndex((source) => IsSameComponent(source, component));

		if (index === -1)
			return true;

		pending_sources.splice(index, 1);
		return false;
	});

	const matches = new Map();

	for (const name of new Set(changed.map((component) => component.name))) {
		const components = changed.filter((component) => component.name === name);
		const candidates = pending_sources.filter((source) => source.name === name);

		// A different amount means the translation is not of this version of the page, so guessing could restore the wrong value
		if (candidates.length !== components.length) {
			console.warn(`[restore-code-attributes] Skipped <${name}> in ${file}, the page has a different amount of them than the source`);
			continue;
		}

		for (const component of components) {
			const best = candidates.reduce((a, b) => CountEqualAttributes(b.attributes, component.attributes) > CountEqualAttributes(a.attributes, component.attributes) ? b : a);
			candidates.splice(candidates.indexOf(best), 1);
			matches.set(component, best);
		}
	}

	return matches;
}

// Tag identifiers determine the page URLs, Crowdin expands inline lists into YAML block lists
function RestoreTags(source, text) {
	const frontMatter = /^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/;
	const original = source.match(frontMatter)?.[0].match(/^tags: \[([^\r\n]+)\]$/m);

	if (!original)
		return text;

	const block = 'tags:\n  - ' + original[1].split(/, */).join('\n  - ');
	const tags = /^tags:[ \t]*(?:\[[^\r\n]*\]|(?:\r?\n[ \t]+- [^\r\n]+)+)$/m;
	return text.replace(frontMatter, header => header.replace(tags, value => value.replace(/\r\n/g, '\n') === block ? value : original[0]));
}

function RestoreFile(source_path, translation_path, locale) {
	const text = fs.readFileSync(translation_path, 'utf8');
	const sourceText = fs.readFileSync(source_path, 'utf8');
	const components = GetComponents(text);
	const matches = MatchChangedComponents(GetComponents(sourceText), components, path.relative(ROOT, translation_path));

	// Chinese docs use the source tags, other locales have established translated tag URLs
	const translated = locale === 'zh' ? RestoreTags(sourceText, text) : text;

	if (matches.size === 0 && translated === text)
		return 0;

	let index = 0;
	const restored = translated.replace(CODE_BLOCK_OR_COMPONENT, (match, name) => {
		if (!name)
			return match;

		const source = matches.get(components[index++]);

		if (!source)
			return match;

		return match.replace(ATTRIBUTE, (attribute, key) => key in source.attributes ? `${key}=${source.attributes[key]}` : attribute);
	});

	if (restored === text)
		return 0;

	fs.writeFileSync(translation_path, restored);
	return 1;
}

let restored_count = 0;

for (const locale of LOCALES) {
	for (const { source, translation } of SOURCES) {
		const translation_folder = path.join(I18N, locale, translation);

		if (!fs.existsSync(translation_folder))
			continue;

		for (const file of fs.readdirSync(translation_folder, { recursive: true }).filter((name) => /\.mdx?$/.test(name))) {
			const source_path = path.join(ROOT, source, file);

			if (fs.existsSync(source_path))
				restored_count += RestoreFile(source_path, path.join(translation_folder, file), locale);
		}
	}
}

console.log(`[restore-code-attributes] Restored tags or component attributes in ${restored_count} files`);
