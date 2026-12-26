using System.Net;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Shouldly;
using TriasDeparture.Infrastructure.Configuration;
using TriasDeparture.Infrastructure.Http;

namespace TriasDeparture.Tests;

public sealed class TriasHttpClientTests
{
    [Fact]
    public async Task Requests_DoNotKeepTheConnectionAlive()
    {
        var handler = new RecordingHandler();
        using var http  = new HttpClient(handler);
        using var cache = new MemoryCache(new MemoryCacheOptions());
        var client = new TriasHttpClient(
            http,
            Options.Create(new TriasOptions { BaseUrl = "http://trias.test/trias" }),
            cache,
            NullLogger<TriasHttpClient>.Instance,
            TimeProvider.System);

        await client.GetDeparturesAsync("at:46:3171");

        handler.ConnectionClose.ShouldBe(true);
    }

    private sealed class RecordingHandler : HttpMessageHandler
    {
        public bool? ConnectionClose { get; private set; }

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            ConnectionClose = request.Headers.ConnectionClose;
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("<Trias/>") });
        }
    }
}
