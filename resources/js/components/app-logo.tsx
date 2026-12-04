import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <div className="flex min-w-0 items-center">
            <AppLogoIcon className="h-11 w-auto shrink-0 object-contain group-data-[collapsible=icon]:size-8" />
        </div>
    );
}
