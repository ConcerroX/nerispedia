FROM mediawiki:1.46.3

# Base image ships only mysqli; add the native PostgreSQL extension for the pgsql backend
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pgsql \
    && rm -rf /var/lib/apt/lists/*

# Harden the uploads directory: send nosniff and block PHP execution under images/
RUN a2enmod headers \
    && printf '%s\n' \
        '<Directory /var/www/html/images>' \
        '    Header always set X-Content-Type-Options "nosniff"' \
        '    <FilesMatch "\.(?i:php|php[0-9]*|phtml|phar|pht|phps)$">' \
        '        SetHandler none' \
        '        Require all denied' \
        '    </FilesMatch>' \
        '</Directory>' \
        'AddType font/woff2 .woff2' \
        'AddType font/woff .woff' \
        > /etc/apache2/conf-available/nerispedia-images.conf \
    && a2enconf nerispedia-images

RUN mkdir -p /var/cache/nerispedia \
    && chown -R www-data:www-data /var/cache/nerispedia \
    && chmod -R 755 /var/cache/nerispedia

# Remove bundled VisualEditor before overlaying our submodule version
RUN rm -rf /var/www/html/extensions/VisualEditor /var/www/html/extensions/VisualEditor.VisualEditor
COPY ./src/ /var/www/html/

#RUN php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
#RUN php composer-setup.php --install-dir=/usr/local/bin --filename=composer
#RUN apt-get update
#RUN apt-get install -y zip libzip-dev
#RUN docker-php-ext-install zip

#WORKDIR /var/www/html/extensions/AWS
#RUN composer install --no-dev --no-security-blocking