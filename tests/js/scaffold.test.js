import { APAS_SCREENS, isValidScreenKey } from '../../src/shared/screens';

describe( 'Abdelhamed Product Ad Studio admin screen registry', () => {
	test( 'registers all four expected admin screens', () => {
		expect( Object.keys( APAS_SCREENS ) ).toEqual( [
			'catalog',
			'brand-kit',
			'settings',
			'editor',
		] );
	} );

	test( 'enforces edit_products for editor and manage_woocommerce for admin screens', () => {
		expect( APAS_SCREENS.editor.capability ).toBe( 'edit_products' );
		expect( APAS_SCREENS.catalog.capability ).toBe( 'manage_woocommerce' );
		expect( APAS_SCREENS[ 'brand-kit' ].capability ).toBe(
			'manage_woocommerce'
		);
		expect( APAS_SCREENS.settings.capability ).toBe( 'manage_woocommerce' );
	} );

	test( 'validates known vs unknown screen keys', () => {
		expect( isValidScreenKey( 'catalog' ) ).toBe( true );
		expect( isValidScreenKey( 'editor' ) ).toBe( true );
		expect( isValidScreenKey( 'unknown-screen' ) ).toBe( false );
		expect( isValidScreenKey( 'toString' ) ).toBe( false );
	} );
} );
