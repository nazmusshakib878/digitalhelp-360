<?php

namespace App\Http\Controllers;

use App\Models\ServiceRequest;
use App\Models\TrendingBanner;
use Illuminate\Http\Request;

class ApiController extends Controller
{
    /** Returns an error response when the admin token is missing/wrong, else null. */
    private function requireAdmin(Request $request)
    {
        $expected = env('ADMIN_API_TOKEN');
        if (!$expected) {
            return response()->json(['error' => 'Admin API is not configured. Set ADMIN_API_TOKEN on the server.'], 503);
        }
        $provided = (string) $request->header('x-admin-token', '');
        if (!hash_equals($expected, $provided)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        return null;
    }

    public function health()
    {
        return response()->json(['status' => 'ok', 'service' => 'Digital Help 360 Laravel Backend']);
    }

    public function getRequests(Request $request)
    {
        if ($denied = $this->requireAdmin($request)) return $denied;
        return response()->json([
            'requests' => ServiceRequest::orderByDesc('id')->get(),
        ]);
    }

    public function storeRequest(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|min:2|max:100',
            'phone' => ['required', 'string', 'regex:/^(?:\+?880|0)1[3-9]\d{8}$/'],
            'service' => 'required|string|max:200',
            'note' => 'nullable|string|max:1000',
        ]);

        $created = ServiceRequest::create([
            'name' => $data['name'],
            'phone' => $data['phone'],
            'service' => $data['service'],
            'note' => $data['note'] ?? '',
            'status' => 'pending',
        ]);

        return response()->json(['request' => $created], 201);
    }

    public function updateRequest(Request $request, int $id)
    {
        if ($denied = $this->requireAdmin($request)) return $denied;
        $data = $request->validate([
            'status' => 'required|in:pending,in_progress,completed',
        ]);

        $item = ServiceRequest::findOrFail($id);
        $item->update(['status' => $data['status']]);

        return response()->json(['request' => $item]);
    }

    public function deleteRequest(Request $request, int $id)
    {
        if ($denied = $this->requireAdmin($request)) return $denied;
        ServiceRequest::findOrFail($id)->delete();
        return response()->json(['ok' => true]);
    }

    public function getTrending()
    {
        $banner = TrendingBanner::first();
        if (!$banner) {
            $banner = TrendingBanner::create([
                'badgeBn' => 'চলমান ট্রেন্ডিং আবেদন',
                'badgeEn' => 'TRENDING NOW',
                'seasonBn' => 'ভর্তি ২০২৬–২৭',
                'seasonEn' => 'Admission 2026–27',
                'titleBn' => 'জাতীয় বিশ্ববিদ্যালয় অনার্স ভর্তি',
                'titleEn' => 'NU Honours Admission',
                'subtitleBn' => 'কলেজ চয়েস ও অনলাইন আবেদন চলছে',
                'subtitleEn' => 'College choice & online form open',
                'href' => '/admissions/national-university',
            ]);
        }
        return response()->json(['trending' => $banner]);
    }

    public function updateTrending(Request $request)
    {
        if ($denied = $this->requireAdmin($request)) return $denied;
        $data = $request->validate([
            'badgeBn' => 'sometimes|string|max:200',
            'badgeEn' => 'sometimes|string|max:200',
            'seasonBn' => 'sometimes|string|max:200',
            'seasonEn' => 'sometimes|string|max:200',
            'titleBn' => 'sometimes|string|max:200',
            'titleEn' => 'sometimes|string|max:200',
            'subtitleBn' => 'sometimes|string|max:200',
            'subtitleEn' => 'sometimes|string|max:200',
            'href' => ['sometimes', 'string', 'max:200', 'regex:#^(\/[A-Za-z0-9\/_-]*|https:\/\/\S+)$#'],
        ]);
        $banner = TrendingBanner::first() ?? new TrendingBanner();
        $banner->fill($data);
        $banner->save();
        return response()->json(['trending' => $banner]);
    }
}
