<?php

if (!function_exists('asset_public')) {
    /**
     * Generate an asset path for the public directory.
     *
     * @param  string  $path
     * @param  bool|null  $secure
     * @return string
     */
    function asset_public($path, $secure = null)
    {
        // Remove any leading slashes from the path
        $path = ltrim($path, '/');
        
        // Get the base URL for the application
        $base = rtrim(app('url')->asset('', $secure), '/');
        
        // Return the full URL to the asset
        return $base.'/'.$path;
    }
}
