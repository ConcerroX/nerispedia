FROM mediawiki:1.46.3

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