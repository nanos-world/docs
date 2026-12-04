// Import the original mapper
import MDXComponents from '@theme-original/MDXComponents';

// Import custom elements
import { HeaderDeclaration, ConstructorDeclaration, FunctionsDeclaration, StaticFunctionsDeclaration, ExamplesDeclaration, EventsDeclaration, PropertiesDeclaration, StaticPropertiesDeclaration, APISourceURL, MethodReference, EventReference } from '@site/src/components/ClassBuilder';
import { Classes, Structs, BasicType, AuthorityType, UtilityClasses, ReferenceLink, Enums, CardLink, AssetPath, NativeType, StaticClasses } from '@site/src/components/_nanos';
import { VideoExternal, ImageExternal, ComparisonSlider, KofiButton, SteamWidget, YouTubeEmbed, MediaLegend, MediaGallery, ImageDarkLight, XPost } from '@site/src/components/Utils';

// Markdown tables fill the content width and scroll sideways when they do not fit
function MarkdownTable(props) {
	return (
		<div className="markdown-table">
			<table {...props} />
		</div>
	);
}

export default {
	// Re-use the default mapping
	...MDXComponents,

	table: MarkdownTable,

	// Define custom elements
	HeaderDeclaration,
	ConstructorDeclaration,
	FunctionsDeclaration,
	StaticFunctionsDeclaration,
	PropertiesDeclaration,
	StaticPropertiesDeclaration,
	EventsDeclaration,
	ExamplesDeclaration,
	APISourceURL,
	UtilityClasses,
	Structs,
	BasicType,
	AuthorityType,
	Classes,
	ReferenceLink,
	Enums,
	MethodReference,
	EventReference,
	CardLink,
	AssetPath,
	VideoExternal,
	ImageExternal,
	MediaLegend,
	MediaGallery,
	ImageDarkLight,
	XPost,
	NativeType,
	StaticClasses,
	ComparisonSlider,
	KofiButton,
	SteamWidget,
	YouTubeEmbed
};