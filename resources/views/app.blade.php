<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'Bismillah Automobile') }}</title>

        @php
            $brandLogo = \App\Services\SiteSettings::getFooterConfig()['brandLogo'] ?? '/images/main-logo.jpg';
            $isCustomLogo = is_string($brandLogo) && $brandLogo !== '/images/main-logo.jpg';
        @endphp
        @if ($isCustomLogo)
            <link rel="icon" href="{{ $brandLogo }}">
        @else
            <link rel="icon" type="image/x-icon" href="/favicon.ico?v=main-logo">
        @endif
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=nunito-sans:400,500,600,700,800,900|ibm-plex-serif:400,600,700|jetbrains-mono:400,500,600,700" rel="stylesheet" />

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
