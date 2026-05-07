// Service Worker for PWA - 离线缓存
const CACHE_NAME = 'customer-visitor-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/manifest.json'
];

// 安装事件
self.addEventListener('install', function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .catch(function(err) {
                console.log('Cache failed:', err);
            })
    );
});

// 获取事件 - 离线优先
self.addEventListener('fetch', function(event) {
    event.respondWith(
        caches.match(event.request)
            .then(function(response) {
                // 缓存命中，返回缓存
                if (response) {
                    return response;
                }
                
                // 克隆请求
                var fetchRequest = event.request.clone();
                
                return fetch(fetchRequest).then(function(response) {
                    // 检查是否是有效响应
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }
                    
                    // 克隆响应
                    var responseToCache = response.clone();
                    
                    caches.open(CACHE_NAME)
                        .then(function(cache) {
                            cache.put(event.request, responseToCache);
                        });
                    
                    return response;
                }).catch(function() {
                    // 离线时返回离线页面
                    return caches.match('/index.html');
                });
            })
    );
});

// 激活事件
self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});
