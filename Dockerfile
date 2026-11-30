FROM mediawiki:1.46.3

# Base image ships only mysqli; add the native PostgreSQL extension for the pgsql backend
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev curl \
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
        > /etc/apache2/conf-available/nerispedia-images.conf \
    && a2enconf nerispedia-images

RUN mkdir -p /var/cache/nerispedia \
    && chown -R www-data:www-data /var/cache/nerispedia \
    && chmod -R 755 /var/cache/nerispedia

# Remove bundled VisualEditor before overlaying our submodule version
RUN rm -rf /var/www/html/extensions/VisualEditor /var/www/html/extensions/VisualEditor.VisualEditor
COPY ./src/ /var/www/html/

# Fetch the prebuilt, unicode-range sliced web font (screen variant) and unpack
# it into the skin's font directory. Override FONT_REF to pin a revision/hash.
ARG FONT_REF=main
RUN mkdir -p /var/www/html/skins/Nerispedia/resources/fonts \
    && curl -fsSL "https://raw.githubusercontent.com/ConcerroX/zhiyi-serif/${FONT_REF}/dist/zhiyisong-screen-web.tar" \
       | tar -x -C /var/www/html/skins/Nerispedia/resources/fonts

#RUN php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
#RUN php composer-setup.php --install-dir=/usr/local/bin --filename=composer
#RUN apt-get update
#RUN apt-get install -y zip libzip-dev
#RUN docker-php-ext-install zip

#WORKDIR /var/www/html/extensions/AWS
#RUN composer install --no-dev --no-security-blocking