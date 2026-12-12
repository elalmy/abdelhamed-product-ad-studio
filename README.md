<a href="https://ahmed-abdelhamed.com/abdelhamed-product-ad-studio/"><img src=".wordpress-org/banner-1544x500.png" alt="Abdelhamed Product Ad Studio for WooCommerce"></a>

# Abdelhamed Product Ad Studio for WooCommerce

[![WordPress.org version](https://img.shields.io/wordpress/plugin/v/abdelhamed-product-ad-studio?label=WordPress.org&logo=wordpress)](https://wordpress.org/plugins/abdelhamed-product-ad-studio/)
[![CI](https://github.com/elalmy/abdelhamed-product-ad-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/elalmy/abdelhamed-product-ad-studio/actions/workflows/ci.yml)
![WordPress 6.5+](https://img.shields.io/badge/WordPress-6.5%2B-21759b)
![PHP 7.4+](https://img.shields.io/badge/PHP-7.4%2B-777bb4)
[![License: GPL v2 or later](https://img.shields.io/badge/license-GPL--2.0--or--later-blue)](LICENSE)

Turns WooCommerce products into social ads and catalog images, rendered in the browser with Canvas2D and no external API.

**[Product page](https://ahmed-abdelhamed.com/abdelhamed-product-ad-studio/)** · **[All my products](https://ahmed-abdelhamed.com/products/)** · **[About the author](https://ahmed-abdelhamed.com/about/)**

## Why this plugin

Product data already holds what an ad needs: image, title, price, discount, stock and reviews. This plugin combines it with your brand kit and renders finished creatives on your own machine, with Arabic text shaping and mixed Arabic/Latin handled properly.

## Features

- **Social editor:** 8 layouts × 4 styles × 4 ratios (`1:1`, `4:5`, `9:16`, `1.91:1`), with drag, resize, snapping and undo.
- **A/B test pack:** a ZIP of creatives with ready-to-edit ad copy.
- **Catalog Studio:** bulk images for products and variations, with a resumable queue and stale-image detection.
- **Catalog delivery:** CSV and XML feeds with multi-ratio image tags, public custom fields, or sync with Meta for WooCommerce.
- **Local image processing:** trimming, white background removal, dominant colour and automatic contrast.
- **Non-destructive:** product images, prices and titles are never changed.

## Screenshots

| Social creative editor | Arabic RTL editor |
| --- | --- |
| ![Social creative editor](.wordpress-org/screenshot-1.png) | ![Arabic RTL editor](.wordpress-org/screenshot-2.png) |
| **Brand kit and live preview** | **Catalog Studio** |
| ![Brand kit and live preview](.wordpress-org/screenshot-3.png) | ![Catalog Studio](.wordpress-org/screenshot-4.png) |

## Installation

**From WordPress.org:** in your dashboard open **Plugins → Add New**, search for **Abdelhamed Product Ad Studio for WooCommerce**, then install and activate it. You can also use WP-CLI:

```bash
wp plugin install abdelhamed-product-ad-studio --activate
```

**From GitHub:** download `abdelhamed-product-ad-studio.zip` from the [latest release](https://github.com/elalmy/abdelhamed-product-ad-studio/releases/latest) and upload it under **Plugins → Add New → Upload Plugin**.

Requires WordPress 6.5+ and PHP 7.4+, with WooCommerce 8.0+ active.

## Development

Requires Node.js 20 or later.

```bash
npm ci
npm run build       # compile src/ into build/
npm run start       # rebuild on change
npm run lint:js
npm run test:unit   # rendering engine and template tests
```

```text
src/engine/        Canvas2D renderer: text fitting, BiDi, colour, image operations
src/editor/        Social creative editor
src/catalog/       Bulk Catalog Studio
includes/          PHP: REST controllers, domain, feeds, admin screens
assets/templates/  JSON templates, styles and their schema
tests/js/          Jest tests
```

PHP coding standards: `composer install && composer phpcs`.

## Privacy and external services

The plugin makes no external network requests. Fonts, templates and scripts ship with it. Bundled fonts are under the SIL Open Font License; their licence files sit next to them in `assets/fonts/`.

## بالعربي

<div dir="rtl">

إضافة ووردبريس مجانية بتحوّل كل منتج في ووكومرس لتصاميم إعلانية جاهزة بمقاسات الفيد والريلز وصور كتالوج Meta، جوّه المتصفح ومن غير أي API خارجي، وبدعم عربي أصيل.

- [الصفحة الرسمية والشرح: Product Ad Studio](https://ahmed-abdelhamed.com/abdelhamed-product-ad-studio/)
- [كل المنتجات والإضافات اللي بنيتها](https://ahmed-abdelhamed.com/products/)
- [عن أحمد عبد الحميد](https://ahmed-abdelhamed.com/about/)

</div>

## Author

Built by **[Ahmed Abdelhamed](https://ahmed-abdelhamed.com/about/)**, a media buyer and WordPress developer. This plugin is one of the [products and free tools](https://ahmed-abdelhamed.com/products/) I build from problems I meet in client work.

Found a bug or have an idea? [Open an issue](https://github.com/elalmy/abdelhamed-product-ad-studio/issues). For guides and details, see the [Abdelhamed Product Ad Studio for WooCommerce page](https://ahmed-abdelhamed.com/abdelhamed-product-ad-studio/).

## License

[GPL-2.0-or-later](LICENSE). Changes are listed in [CHANGELOG.md](CHANGELOG.md).
