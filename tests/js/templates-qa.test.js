import fs from 'fs';
import path from 'path';
import { DEFAULT_BRAND_KIT, RATIOS } from '../../src/engine/constants';
import {
	buildColorTokens,
	contrastRatio,
	resolveColorToken,
} from '../../src/engine/color';
import {
	boxesOverlap,
	computeFrameBox,
	isBoxInsideCanvas,
	mergeLayer,
} from '../../src/engine/layout';
import { validateTemplate } from '../../src/engine/validator';

const TEMPLATES_ROOT = path.resolve( __dirname, '../../assets/templates' );

function loadDir( sub ) {
	const dir = path.join( TEMPLATES_ROOT, sub );
	return fs
		.readdirSync( dir )
		.filter( ( f ) => f.endsWith( '.json' ) )
		.sort()
		.map( ( f ) =>
			JSON.parse( fs.readFileSync( path.join( dir, f ), 'utf8' ) )
		);
}

const styles = loadDir( 'styles' );
const socialTemplates = loadDir( 'social' );
const catalogTemplates = loadDir( 'catalog' );
const allTemplates = [ ...socialTemplates, ...catalogTemplates ];

describe( 'Abdelhamed Product Ad Studio Template QA Matrix (SPEC.md §6 & §10)', () => {
	test( 'ships exactly 4 styles, 8 social templates, and 6 catalog templates', () => {
		expect( styles ).toHaveLength( 4 );
		expect( socialTemplates ).toHaveLength( 8 );
		expect( catalogTemplates ).toHaveLength( 6 );
	} );

	test.each( allTemplates.map( ( t ) => [ t.id, t ] ) )(
		'template "%s" passes v1 JSON schema validation',
		( _id, tpl ) => {
			const res = validateTemplate( tpl );
			expect( res.errors ).toEqual( [] );
			expect( res.valid ).toBe( true );
		}
	);

	test.each( allTemplates.map( ( t ) => [ t.id, t ] ) )(
		'template "%s" keeps every layer inside canvas bounds across all ratios in LTR and RTL',
		( _id, tpl ) => {
			for ( const ratio of tpl.ratios ) {
				const dim = RATIOS[ ratio ];
				for ( const isRtl of [ false, true ] ) {
					for ( const rawLayer of tpl.layers ) {
						const layer = mergeLayer( rawLayer, ratio );
						const box = computeFrameBox(
							layer.frame,
							dim.width,
							dim.height,
							isRtl,
							layer.mirror
						);
						expect(
							isBoxInsideCanvas( box, dim.width, dim.height, 4 )
						).toBe( true );
					}
				}
			}
		}
	);

	test.each(
		catalogTemplates
			.filter( ( t ) => t.price_mode === 'meta_overlay' )
			.map( ( t ) => [ t.id, t ] )
	)(
		'catalog meta_overlay template "%s" keeps meta_overlay_area free of text and badges',
		( _id, tpl ) => {
			for ( const ratio of tpl.ratios ) {
				const dim = RATIOS[ ratio ];
				const overlayBox = {
					x: tpl.meta_overlay_area.x * dim.width,
					y: tpl.meta_overlay_area.y * dim.height,
					w: tpl.meta_overlay_area.w * dim.width,
					h: tpl.meta_overlay_area.h * dim.height,
				};

				for ( const rawLayer of tpl.layers ) {
					if (
						rawLayer.type !== 'text' &&
						rawLayer.type !== 'badge'
					) {
						continue;
					}
					const layer = mergeLayer( rawLayer, ratio );
					const box = computeFrameBox(
						layer.frame,
						dim.width,
						dim.height,
						false,
						layer.mirror
					);
					expect( boxesOverlap( box, overlayBox ) ).toBe( false );
				}
			}
		}
	);

	test( 'all styles maintain WCAG contrast >= 4.5 for body text on surface', () => {
		for ( const style of styles ) {
			const tokens = buildColorTokens( DEFAULT_BRAND_KIT, style, {
				dominant: '#0F766E',
			} );
			const bg = resolveColorToken(
				{ type: 'token', value: 'surface' },
				tokens
			);
			const fg = resolveColorToken(
				{ type: 'token', value: 'text' },
				tokens
			);
			expect( contrastRatio( fg, bg ) ).toBeGreaterThanOrEqual( 4.5 );
		}
	} );
} );
