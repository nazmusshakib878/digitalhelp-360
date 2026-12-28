<?php

namespace App\Http\Controllers;

use App\Models\ServiceRequest;
use App\Models\TrendingBanner;
use Illuminate\Http\Request;

class ApiController extends Controller
{
    public function health()
    {
        return response()->json(['status' => 'ok', 'service' => 'Digital Help 360 Laravel Backend']);
    }

    public function getRequests()
    {
        return response()->json([
            'requests' => ServiceRequest::orderByDesc('id')->get(),
        ]);
    }

    public function storeRequest(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:50',
            'service' => 'required|string|max:255',
            'note' => 'nullable|string',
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
        $data = $request->validate([
            'status' => 'required|in:pending,in_progress,completed',
        ]);

        $item = ServiceRequest::findOrFail($id);
        $item->update(['status' => $data['status']]);

        return response()->json(['request' => $item]);
    }

    public function deleteRequest(int $id)
    {
        ServiceRequest::where('id', $id)->delete();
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
        $banner = TrendingBanner::first() ?? new TrendingBanner();
        $banner->fill($request->only([
            'badgeBn', 'badgeEn', 'seasonBn', 'seasonEn',
            'titleBn', 'titleEn', 'subtitleBn', 'subtitleEn', 'href',
        ]));
        $banner->save();
        return response()->json(['trending' => $banner]);
    }
}
