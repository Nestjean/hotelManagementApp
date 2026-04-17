<?php
// src/EventListener/CorsPreflightListener.php
namespace App\EventListener;

use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpFoundation\Response;

class CorsPreflightListener
{
    public function onKernelRequest(RequestEvent $event)
    {
        $request = $event->getRequest();

        // Gérer les requêtes OPTIONS (preflight)
        if ($request->getMethod() === 'OPTIONS') {
            $response = new Response();
            $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
            $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
            $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept');
            $response->headers->set('Access-Control-Allow-Credentials', 'true'); // AJOUT IMPORTANT
            $response->headers->set('Access-Control-Max-Age', '3600');
            $response->headers->set('Access-Control-Expose-Headers', 'Authorization'); // AJOUT IMPORTANT
            $event->setResponse($response);
        }
    }

    // AJOUTEZ cette méthode pour gérer les réponses CORS
    public function onKernelResponse(ResponseEvent $event)
    {
        $request = $event->getRequest();
        $response = $event->getResponse();

        // Ne pas appliquer CORS aux requêtes OPTIONS (déjà gérées)
        if ($request->getMethod() === 'OPTIONS') {
            return;
        }

        // Appliquer les headers CORS à toutes les réponses
        $response->headers->set('Access-Control-Allow-Origin', 'http://localhost:3000');
        $response->headers->set('Access-Control-Allow-Credentials', 'true'); // ESSENTIEL
        $response->headers->set('Access-Control-Expose-Headers', 'Authorization'); // PERMET AU FRONTEND DE LIRE LE HEADER
    }
}