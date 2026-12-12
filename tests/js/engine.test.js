import {
	buildColorTokens,
	contrastRatio,
	lightenColor,
	pickContrastText,
} from '../../src/engine/color';
import { extractDominantColorFromPixels } from '../../src/engine/imageOps';
import {
	boxesOverlap,
	computeFrameBox,
	isBoxInsideCanvas,
	mergeLayer,
	resolveFontSpec,
} from '../../src/engine/layout';
import { fitTextToBox, wrapTextLines } from '../../src/engine/text';
import {
	detectTextDirection,
	evaluateVisibleIf,
	formatPrice,
	interpolateText,
	isolateMixedBiDi,
	toArabicIndicNumerals,
} from '../../src/engine/tokens';
import { validateTemplate } from '../../src/engine/validator';
import {
	buildAdCopyText,
	buildCopy,
	buildCreativeFilename,
} from '../../src/shared/copy';
import { FIXTURE_PRODUCTS } from './fixtures/products';

function createMockContext( charWidthFactor = 0.56 ) {
	const ctx = {
		font: '700 32px "Cairo", sans-serif',
		measureText( text ) {
			const match = String( ctx.font ).match( /(\d+(?:\.\d+)?)px/ );
			const size = match ? parseFloat( match[ 1 ] ) : 16;
			return { width: String( text ).length * size * charWidthFactor };
		},
	};
	return ctx;
}

describe( 'Abdelhamed Product Ad Studio Engine — tokens, numerals, BiDi, and price formatting', () => {
	test( 'converts digits to Arabic-Indic numerals', () => {
		expect( toArabicIndicNumerals( '129,999.00' ) ).toBe( '١٢٩,٩٩٩.٠٠' );
		expect( toArabicIndicNumerals( '-30%' ) ).toBe( '-٣٠%' );
	} );

	test( 'formats prices using store WooCommerce settings and numeral preference', () => {
		const egpFormat = {
			decimals: 2,
			decimal_sep: '.',
			thousand_sep: ',',
			currency_symbol: 'ج.م',
			currency_pos: 'right_space',
		};
		expect( formatPrice( 129999, egpFormat, 'latin' ) ).toBe(
			'129,999.00 ج.م'
		);
		expect( formatPrice( 129999, egpFormat, 'arabic' ) ).toBe(
			'١٢٩,٩٩٩.٠٠ ج.م'
		);

		const usdFormat = {
			decimals: 2,
			decimal_sep: '.',
			thousand_sep: ',',
			currency_symbol: '$',
			currency_pos: 'left',
		};
		expect( formatPrice( 49.5, usdFormat, 'latin' ) ).toBe( '$49.50' );
	} );

	test( 'detects Arabic vs Latin text direction and isolates mixed BiDi runs', () => {
		expect( detectTextDirection( 'خصم 30% على iPhone 15' ) ).toBe( 'rtl' );
		expect( detectTextDirection( 'Save 30% on iPhone 15' ) ).toBe( 'ltr' );
		const isolated = isolateMixedBiDi(
			'خصم -30% على iPhone 15 Pro Max',
			'rtl'
		);
		expect( isolated ).toContain( '\u2066-30%\u2069' );
		expect( isolated ).toContain( '\u2066iPhone 15 Pro Max\u2069' );
	} );

	test( 'interpolates template variables and evaluates visibleIf expressions', () => {
		const ctx = {
			product: FIXTURE_PRODUCTS[ 0 ],
			promo: { code: 'EID20' },
		};
		expect(
			interpolateText( '-{{product.discount_percent}}%', ctx, 'arabic' )
		).toBe( '-٣٣%' );
		expect( evaluateVisibleIf( 'product.on_sale', ctx ) ).toBe( true );
		expect( evaluateVisibleIf( '!product.on_sale', ctx ) ).toBe( false );
		expect( evaluateVisibleIf( 'promo.code', ctx ) ).toBe( true );
		expect( evaluateVisibleIf( 'promo.missing', ctx ) ).toBe( false );
	} );
} );

describe( 'Abdelhamed Product Ad Studio Engine — layout math & RTL mirroring', () => {
	test( 'computes anchored boxes and mirrors horizontal anchors in RTL', () => {
		const ltr = computeFrameBox(
			{ x: 0.1, y: 0.1, w: 0.2, h: 0.1, anchor: 'top-left' },
			1000,
			1000,
			false
		);
		expect( ltr.x ).toBeCloseTo( 100 );
		expect( ltr.y ).toBeCloseTo( 100 );

		const rtl = computeFrameBox(
			{ x: 0.1, y: 0.1, w: 0.2, h: 0.1, anchor: 'top-left' },
			1000,
			1000,
			true
		);
		// Mirrored x = 0.9 with top-right anchor => box left = 900 - 200 = 700.
		expect( rtl.x ).toBeCloseTo( 700 );
		expect( rtl.y ).toBeCloseTo( 100 );

		const rtlNoMirror = computeFrameBox(
			{ x: 0.1, y: 0.1, w: 0.2, h: 0.1, anchor: 'top-left' },
			1000,
			1000,
			true,
			false
		);
		expect( rtlNoMirror.x ).toBeCloseTo( 100 );
	} );

	test( 'merges per-ratio overrides cleanly and resolves Arabic vs Latin fonts', () => {
		const merged = mergeLayer(
			{
				id: 'product',
				type: 'image',
				frame: { x: 0.5, y: 0.45, w: 0.8, h: 0.6, anchor: 'center' },
				ratios: { '9:16': { frame: { y: 0.4, h: 0.5 } } },
			},
			'9:16',
			{ frame: { x: 0.52 } }
		);
		expect( merged.frame.x ).toBe( 0.52 );
		expect( merged.frame.y ).toBe( 0.4 );
		expect( merged.frame.h ).toBe( 0.5 );

		const arFont = resolveFontSpec( 'display', 'rtl', {
			fonts: { ar_display: 'tajawal-800', en_display: 'inter-800' },
		} );
		expect( arFont.family ).toBe( 'Tajawal' );
		expect( arFont.weight ).toBe( '800' );
	} );

	test( 'detects box bounds and overlaps accurately', () => {
		expect(
			isBoxInsideCanvas( { x: 10, y: 10, w: 100, h: 100 }, 1080, 1080 )
		).toBe( true );
		expect(
			isBoxInsideCanvas( { x: 1000, y: 10, w: 100, h: 100 }, 1080, 1080 )
		).toBe( false );
		expect(
			boxesOverlap(
				{ x: 0, y: 0, w: 100, h: 100 },
				{ x: 90, y: 90, w: 50, h: 50 }
			)
		).toBe( true );
		expect(
			boxesOverlap(
				{ x: 0, y: 0, w: 100, h: 100 },
				{ x: 100, y: 0, w: 50, h: 50 }
			)
		).toBe( false );
	} );
} );

describe( 'Abdelhamed Product Ad Studio Engine — text wrapping & binary-search auto-fit', () => {
	test( 'wraps long titles and auto-fits font size inside box without overflow', () => {
		const ctx = createMockContext();
		const lines = wrapTextLines(
			ctx,
			'Precision Gooseneck Electric Coffee Kettle',
			260
		);
		expect( lines.length ).toBeGreaterThan( 1 );

		const fitted = fitTextToBox( ctx, {
			text: FIXTURE_PRODUCTS[ 0 ].title,
			family: 'Cairo',
			weight: '800',
			maxSizePx: 72,
			minSizePx: 22,
			boxWidth: 800,
			boxHeight: 160,
			maxLines: 2,
		} );
		expect( fitted.lines.length ).toBeLessThanOrEqual( 2 );
		expect( fitted.fontSize ).toBeGreaterThanOrEqual( 22 );
		expect( fitted.fontSize ).toBeLessThanOrEqual( 72 );
		expect( fitted.maxLineWidth ).toBeLessThanOrEqual( 802 );
	} );

	test( 'adds ellipsis when text exceeds maxLines even at minimum font size', () => {
		const ctx = createMockContext();
		const fitted = fitTextToBox( ctx, {
			text: 'Word '.repeat( 60 ).trim(),
			family: 'Inter',
			weight: '500',
			maxSizePx: 40,
			minSizePx: 24,
			boxWidth: 300,
			boxHeight: 70,
			maxLines: 1,
		} );
		expect( fitted.lines.length ).toBe( 1 );
		expect( fitted.lines[ 0 ].endsWith( '…' ) ).toBe( true );
		expect( fitted.overflowed ).toBe( true );
	} );
} );

describe( 'Abdelhamed Product Ad Studio Engine — color contrast, dominant color & validator', () => {
	test( 'computes WCAG contrast ratio and selects readable auto-contrast text', () => {
		expect( contrastRatio( '#000000', '#FFFFFF' ) ).toBeCloseTo( 21, 1 );
		expect( pickContrastText( '#101828' ) ).toBe( '#FFFFFF' );
		expect( pickContrastText( '#FFF5B8' ) ).toBe( '#141417' );
		expect( lightenColor( '#E4572E', 0.85 ) ).toMatch( /^#[0-9A-F]{6}$/ );

		const tokens = buildColorTokens( {}, {}, { dominant: '#0F766E' } );
		expect( tokens[ 'product.dominant' ] ).toBe( '#0F766E' );
		expect( tokens[ 'product.contrastText' ] ).toBe( '#FFFFFF' );
	} );

	test( 'extracts dominant chromatic color while ignoring white/transparent background', () => {
		// 16 pixels: 8 white, 2 transparent, 6 teal (#0D9488 -> 13, 148, 136).
		const pixels = new Uint8ClampedArray( 16 * 4 );
		for ( let i = 0; i < 8; i++ ) {
			pixels.set( [ 255, 255, 255, 255 ], i * 4 );
		}
		for ( let i = 8; i < 10; i++ ) {
			pixels.set( [ 0, 0, 0, 0 ], i * 4 );
		}
		for ( let i = 10; i < 16; i++ ) {
			pixels.set( [ 13, 148, 136, 255 ], i * 4 );
		}
		const res = extractDominantColorFromPixels( pixels );
		expect( res.dominant ).toBe( '#0D9488' );
		expect(
			contrastRatio( res.contrastText, res.dominant )
		).toBeGreaterThanOrEqual( 4.5 );
	} );

	test( 'validates templates and rejects price variables in meta_overlay catalog templates', () => {
		const invalidCatalog = {
			schema: 1,
			id: 'bad-catalog',
			version: 1,
			kind: 'catalog',
			name: { ar: 'قالب', en: 'Catalog' },
			ratios: [ '1:1' ],
			price_mode: 'meta_overlay',
			background: { type: 'token', value: 'surface' },
			meta_overlay_area: { x: 0, y: 0.78, w: 1, h: 0.22 },
			layers: [
				{
					id: 'price',
					type: 'text',
					text: '{{product.price_formatted}}',
					frame: { x: 0.5, y: 0.5, w: 0.6, h: 0.1, anchor: 'center' },
				},
			],
		};
		const res = validateTemplate( invalidCatalog );
		expect( res.valid ).toBe( false );
		expect( res.errors.join( ' ' ) ).toContain( 'meta_overlay' );
	} );

	test( 'builds localized copy, A/B ad copy, and deterministic filenames', () => {
		const copy = buildCopy(
			FIXTURE_PRODUCTS[ 0 ],
			{ numerals: 'arabic' },
			'ar'
		);
		expect( copy.save ).toContain( 'وفّر' );
		expect( copy.last_items ).toContain( '٤' );

		const adCopy = buildAdCopyText(
			FIXTURE_PRODUCTS[ 0 ],
			{ numerals: 'latin', cta: { ar: 'اطلب الآن' } },
			{ code: 'SAVE15' },
			'ar'
		);
		expect( adCopy ).toContain( 'SAVE15' );

		const filename = buildCreativeFilename( {
			productSlug: 'Abaya Black',
			templateId: 'price-hero',
			style: 'bold-sale',
			ratio: '4:5',
			extension: 'jpg',
			date: new Date( '2026-12-08T10:00:00Z' ),
		} );
		expect( filename ).toBe(
			'abaya-black_price-hero_bold-sale_4x5_2026-12-08.jpg'
		);
	} );
} );
