#!/bin/bash

if [ -f .env ]; then
  . .env
fi

case "$WT_DB_TYPE" in
  postgresql)
    SQL_USERNAME="$POSTGRES_USERNAME"
    SQL_PASSWORD="$POSTGRES_PASSWORD"
    ;;
  mssql)
    SQL_USERNAME="$MSSQL_USERNAME"
    SQL_PASSWORD="$MSSQL_SA_PASSWORD"
    ;;
  *)
    echo "Unknown WT_DB_TYPE: $WT_DB_TYPE"
    exit 1
    ;;
esac

cat /tmp/wt/xHttp.ini > /WebsoftServer/xHttp.ini
cat /tmp/wt/spxml_unibridge_config.xml > /WebsoftServer/spxml_unibridge_config.xml

sed -i "s/\$DB_TYPE/$WT_DB_TYPE/g" /WebsoftServer/spxml_unibridge_config.xml
sed -i "s/\$SQL_USERNAME/$SQL_USERNAME/g" /WebsoftServer/spxml_unibridge_config.xml
sed -i "s/\$SQL_PASSWORD/$SQL_PASSWORD/g" /WebsoftServer/spxml_unibridge_config.xml

sed -i "s/\$MAILPIT_DOCKER_SMTP_PORT/$MAILPIT_DOCKER_SMTP_PORT/g" /WebsoftServer/is.js
sed -i "s/\$SMTP_LOGIN/$SMTP_LOGIN/g" /WebsoftServer/is.js
sed -i "s/\$SMTP_PASSWORD/$SMTP_PASSWORD/g" /WebsoftServer/is.js

./xhttp.out