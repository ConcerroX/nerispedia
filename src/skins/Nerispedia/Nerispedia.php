<?php

use MediaWiki\Skin\SkinMustache;

class Nerispedia extends SkinMustache
{
    public function getTemplateData()
    {
        $data = parent::getTemplateData();
        return $data + ["data-json" => json_encode($data),];
    }
}