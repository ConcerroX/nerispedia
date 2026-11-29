<?php

use MediaWiki\MediaWikiServices;
use MediaWiki\Skin\SkinMustache;

class Nerispedia extends SkinMustache
{
    public function getTemplateData()
    {
        $data = parent::getTemplateData();

        $avatarUrl = '';
        $displayName = '';
        $email = '';

        $user = $this->getUser();
        if ( $user->isRegistered() ) {
            $displayName = $user->getRealName() !== '' ? $user->getRealName() : $user->getName();
            $email = $user->getEmail();
            $token = $_SERVER['HTTP_X_FORWARDED_ACCESS_TOKEN'] ?? '';
            if ( $token !== '' ) {
                $avatarUrl = $this->fetchLogtoAvatar( $token );
            }
        }

        return $data + [
            'data-json' => json_encode( $data ),
            'sidebar-logged-in' => $user->isRegistered(),
            'sidebar-has-avatar' => $avatarUrl !== '',
            'sidebar-avatar-url' => $avatarUrl,
            'sidebar-display-name' => $displayName,
            'sidebar-has-email' => $email !== '',
            'sidebar-user-email' => $email,
        ];
    }

    /**
     * Fetch the user's avatar (picture claim) from the Logto userinfo endpoint.
     * Cached per access token to avoid a request on every page view.
     */
    private function fetchLogtoAvatar( string $token ): string
    {
        $cache = MediaWikiServices::getInstance()->getMainWANObjectCache();
        $key = $cache->makeGlobalKey( 'nerispedia-avatar', sha1( $token ) );

        return (string)$cache->getWithSetCallback( $key, 3600, function () use ( $token ) {
            try {
                $req = MediaWikiServices::getInstance()->getHttpRequestFactory()
                    ->create( 'https://auth.ninrican.xyz/oidc/me', [ 'timeout' => 3 ], __METHOD__ );
                $req->setHeader( 'Authorization', 'Bearer ' . $token );
                $req->setHeader( 'Accept', 'application/json' );
                if ( $req->execute()->isOK() ) {
                    $profile = json_decode( $req->getContent(), true );
                    if ( is_array( $profile ) && !empty( $profile['picture'] ) ) {
                        return (string)$profile['picture'];
                    }
                }
            } catch ( Exception $e ) {
                // Ignore; fall back to no avatar.
            }
            return '';
        } );
    }
}
