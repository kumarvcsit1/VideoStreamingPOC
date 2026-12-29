using System.Net.Http.Headers;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(o => o.AddPolicy("react", p => p
    .WithOrigins("http://localhost:5173",
        "https://video-streaming-client-yo27.onrender.com")
    .AllowAnyHeader()
    .AllowAnyMethod()
    .WithExposedHeaders("Content-Range", "Accept-Ranges", "Content-Length")));

builder.Services.AddHttpClient("video", c => c.Timeout = Timeout.InfiniteTimeSpan);

var app = builder.Build();

app.UseCors("react");

// Server-side map of id -> URL. Never accept raw URLs from clients (SSRF).
var sources = new Dictionary<string, string>
{
    ["Tools"] = "https://media.w3.org/wai/evaluation-intros/tools-for-evaluating.mp4",
    ["Users"] = "https://media.w3.org/wai/evaluation-intros/involving-users.mp4",
    ["Test"] = "https://assets.testfiles.dev/video/sample-3s.mp4",
    ["Bunny"] = "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4",
};

app.MapGet("/api/videos", () => sources.Keys);

app.MapGet("/api/video/{id}", async (string id, HttpContext ctx, IHttpClientFactory factory) =>
{
    if (!sources.TryGetValue(id, out var sourceUrl))
        return Results.NotFound();

    var client = factory.CreateClient("video");
    using var req = new HttpRequestMessage(HttpMethod.Get, sourceUrl);

    // Forward Range so seeking works
    if (ctx.Request.Headers.TryGetValue("Range", out var range))
        req.Headers.TryAddWithoutValidation("Range", (string?)range);

    using var upstream = await client.SendAsync(req, HttpCompletionOption.ResponseHeadersRead, ctx.RequestAborted);

    ctx.Response.StatusCode = (int)upstream.StatusCode; // 200 or 206
    ctx.Response.ContentType = upstream.Content.Headers.ContentType?.ToString() ?? "video/mp4";
    ctx.Response.Headers.AcceptRanges = "bytes";
    ctx.Response.Headers.ContentDisposition = "inline";
    ctx.Response.Headers.CacheControl = "no-store";

    if (upstream.Content.Headers.ContentLength is long len)
        ctx.Response.ContentLength = len;
    if (upstream.Content.Headers.ContentRange is ContentRangeHeaderValue cr)
        ctx.Response.Headers.ContentRange = cr.ToString();

    await using var stream = await upstream.Content.ReadAsStreamAsync(ctx.RequestAborted);
    await stream.CopyToAsync(ctx.Response.Body, ctx.RequestAborted);
    return Results.Empty;
});

app.Run();