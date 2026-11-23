<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="robots" content="noindex, follow"/>
        <title>XML Sitemap | 99Sweepstakes</title>
        <style>
          body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1f1633;margin:0;padding:32px;background:#f7f5fb}
          h1{font-size:24px;margin:0 0 6px;color:#5b21b6}
          p{color:#5c5470;margin:0 0 20px;font-size:14px}
          table{border-collapse:collapse;width:100%;background:#fff;font-size:14px}
          th{background:#6d28d9;color:#fff;text-align:left;padding:10px 12px}
          td{padding:8px 12px;border-bottom:1px solid #eee}
          tr:nth-child(even) td{background:#faf8ff}
          a{color:#6d28d9;text-decoration:none}
          a:hover{text-decoration:underline}
        </style>
      </head>
      <body>
        <h1>99Sweepstakes XML Sitemap</h1>
        <xsl:choose>
          <xsl:when test="s:sitemapindex">
            <p>This sitemap index contains <xsl:value-of select="count(s:sitemapindex/s:sitemap)"/> sitemaps.</p>
            <table>
              <tr><th>Sitemap</th><th>Last modified</th></tr>
              <xsl:for-each select="s:sitemapindex/s:sitemap">
                <tr>
                  <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                  <td><xsl:value-of select="s:lastmod"/></td>
                </tr>
              </xsl:for-each>
            </table>
          </xsl:when>
          <xsl:otherwise>
            <p>This sitemap contains <xsl:value-of select="count(s:urlset/s:url)"/> URLs. <a href="/sitemap_index.xml">Back to the sitemap index</a></p>
            <table>
              <tr><th>URL</th><th>Last modified</th></tr>
              <xsl:for-each select="s:urlset/s:url">
                <tr>
                  <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                  <td><xsl:value-of select="s:lastmod"/></td>
                </tr>
              </xsl:for-each>
            </table>
          </xsl:otherwise>
        </xsl:choose>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
