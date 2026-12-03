/**
 * @jest-environment node
 *
 * The card that moves the license to another site (0.2.4). Its two children sat on one
 * flex row: the text column (flex: 1) and the confirm button. Opening the
 * deactivate confirmation puts a full sentence and two buttons in the second
 * child, which then took the row and squeezed the text column to ~100px, a
 * word or two per line (Rentiva dev, 2026-12-03). The card now wraps: the text
 * keeps a basis and the confirmation drops below it when the row is short.
 */
const { join } = require( 'node:path' );
// eslint-disable-next-line import/no-extraneous-dependencies -- dev-only, ships with @wordpress/scripts.
const sass = require( 'sass' );

const css = sass
	.compile( join( __dirname, '..', 'src-react', 'license-panel.scss' ) )
	.css.replace( /\/\*[\s\S]*?\*\//g, '' );

// Declarations of the top-level rules whose selector list includes `selector`.
const rulesFor = ( selector ) =>
	[ ...css.matchAll( /(?<=^|\})\s*([^{}@]+)\{([^{}]*)\}/g ) ]
		.filter( ( m ) =>
			m[ 1 ]
				.split( ',' )
				.map( ( s ) => s.trim() )
				.includes( selector )
		)
		.map( ( m ) => m[ 2 ] )
		.join( ';' );

test( 'the move card wraps instead of squeezing its text', () => {
	expect( rulesFor( '.mhmprokit-lic-move' ) ).toMatch( /flex-wrap:\s*wrap/ );
} );

test( 'in the narrow column layout the basis is not a height', () => {
	const narrow = [
		...css.matchAll(
			/@media[^{]*max-width:\s*782px[^{]*\{([\s\S]*?)\n\}/g
		),
	]
		.map( ( m ) => m[ 1 ] )
		.join( '\n' );
	expect( narrow ).toMatch(
		/\.mhmprokit-lic-move > div:first-child\s*\{[^}]*flex-basis:\s*auto/
	);
} );

test( 'the text column keeps a basis and may shrink below its content', () => {
	const text = rulesFor( '.mhmprokit-lic-move > div:first-child' );
	expect( text ).toMatch( /flex:\s*1 1 \d+(\.\d+)?em/ );
	expect( text ).toMatch( /min-width:\s*0/ );
} );
