FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public /src
# Minden változat saját mappába kerül, így frissítés után a böngésző nem keveri a régi és az új fájlokat
RUN cd /src && H=$(find . -type f | sort | xargs cat | sha1sum | cut -c1-10) \
 && R=/usr/share/nginx/html && rm -rf $R/* && mkdir -p $R/v/$H \
 && cp -r js tex voice font vendor style.css $R/v/$H/ && cp robots.txt $R/ \
 && sed "s#<head>#<head><base href=\"/v/$H/\">#" index.html > $R/index.html && grep -q "/v/$H/" $R/index.html
EXPOSE 80
