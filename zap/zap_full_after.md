# ZAP Scanning Report

ZAP by [Checkmarx](https://checkmarx.com/).


## Summary of Alerts

| Risk Level | Number of Alerts |
| --- | --- |
| High | 0 |
| Medium | 0 |
| Low | 0 |
| Informational | 2 |




## Insights

| Level | Reason | Site | Description | Statistic |
| --- | --- | --- | --- | --- |
| Info | Informational |  | Percentage of network failures | 5 % |
| Info | Informational | http://host.docker.internal:4000 | Percentage of responses with status code 2xx | 6 % |
| Info | Informational | http://host.docker.internal:4000 | Percentage of responses with status code 4xx | 93 % |
| Info | Informational | http://host.docker.internal:4000 | Percentage of endpoints with content type application/json | 100 % |
| Info | Informational | http://host.docker.internal:4000 | Percentage of endpoints with method GET | 100 % |
| Info | Informational | http://host.docker.internal:4000 | Count of total endpoints | 3    |







## Alerts

| Name | Risk Level | Number of Instances |
| --- | --- | --- |
| CORS Header | Informational | 4 |
| Storable and Cacheable Content | Informational | 4 |




## Alert Detail



### [ CORS Header ](https://www.zaproxy.org/docs/alerts/40040/)



##### Informational (High)

### Description

Cross-Origin Resource Sharing (CORS) is an HTTP-header based mechanism that allows a server to indicate any other origins (domain, scheme, or port) than its own from which a browser should permit loading of resources. It relaxes the Same-Origin Policy (SOP).

* URL: http://host.docker.internal:4000
  * Node Name: `http://host.docker.internal:4000`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://gEEBAWpb.com`
  * Evidence: ``
  * Other Info: ``
* URL: http://host.docker.internal:4000/
  * Node Name: `http://host.docker.internal:4000/`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://gEEBAWpb.com`
  * Evidence: ``
  * Other Info: ``
* URL: http://host.docker.internal:4000/robots.txt
  * Node Name: `http://host.docker.internal:4000/robots.txt`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://gEEBAWpb.com`
  * Evidence: ``
  * Other Info: ``
* URL: http://host.docker.internal:4000/sitemap.xml
  * Node Name: `http://host.docker.internal:4000/sitemap.xml`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://gEEBAWpb.com`
  * Evidence: ``
  * Other Info: ``


Instances: 4

### Solution

If a web resource contains sensitive information, the origin should be properly specified in the Access-Control-Allow-Origin header. Only trusted websites needing this resource should be specified in this header, with the most secured protocol supported.

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
* [ https://portswigger.net/web-security/cors ](https://portswigger.net/web-security/cors)


#### CWE Id: [ 942 ](https://cwe.mitre.org/data/definitions/942.html)


#### WASC Id: 14

#### Source ID: 1

### [ Storable and Cacheable Content ](https://www.zaproxy.org/docs/alerts/10049/)



##### Informational (Medium)

### Description

The response contents are storable by caching components such as proxy servers, and may be retrieved directly from the cache, rather than from the origin server by the caching servers, in response to similar requests from other users. If the response data is sensitive, personal or user-specific, this may result in sensitive information being leaked. In some cases, this may even result in a user gaining complete control of the session of another user, depending on the configuration of the caching components in use in their environment. This is primarily an issue where "shared" caching servers such as "proxy" caches are configured on the local network. This configuration is typically found in corporate or educational environments, for instance.

* URL: http://host.docker.internal:4000
  * Node Name: `http://host.docker.internal:4000`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: `In the absence of an explicitly specified caching lifetime directive in the response, a liberal lifetime heuristic of 1 year was assumed. This is permitted by rfc7234.`
* URL: http://host.docker.internal:4000/
  * Node Name: `http://host.docker.internal:4000/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: `In the absence of an explicitly specified caching lifetime directive in the response, a liberal lifetime heuristic of 1 year was assumed. This is permitted by rfc7234.`
* URL: http://host.docker.internal:4000/robots.txt
  * Node Name: `http://host.docker.internal:4000/robots.txt`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: `In the absence of an explicitly specified caching lifetime directive in the response, a liberal lifetime heuristic of 1 year was assumed. This is permitted by rfc7234.`
* URL: http://host.docker.internal:4000/sitemap.xml
  * Node Name: `http://host.docker.internal:4000/sitemap.xml`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: `In the absence of an explicitly specified caching lifetime directive in the response, a liberal lifetime heuristic of 1 year was assumed. This is permitted by rfc7234.`


Instances: 4

### Solution

Validate that the response does not contain sensitive, personal or user-specific information. If it does, consider the use of the following HTTP response headers, to limit, or prevent the content being stored and retrieved from the cache by another user:
Cache-Control: no-cache, no-store, must-revalidate, private
Pragma: no-cache
Expires: 0
This configuration directs both HTTP 1.0 and HTTP 1.1 compliant caching servers to not store the response, and to not retrieve the response (without validation) from the cache, in response to a similar request.

### Reference


* [ https://datatracker.ietf.org/doc/html/rfc7234 ](https://datatracker.ietf.org/doc/html/rfc7234)
* [ https://datatracker.ietf.org/doc/html/rfc7231 ](https://datatracker.ietf.org/doc/html/rfc7231)
* [ https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html ](https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html)


#### CWE Id: [ 524 ](https://cwe.mitre.org/data/definitions/524.html)


#### WASC Id: 13

#### Source ID: 3


