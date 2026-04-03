using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Configuration;
using SmartE_Commerce_Business.Contracts;

namespace SmartE_Commerce_Business.Services
{
    public class CloudinaryService : ICloudinaryService
    {
        private readonly Cloudinary? _cloudinary;

        public CloudinaryService(IConfiguration configuration)
        {
            var cloudName = configuration["Cloudinary:CloudName"];
            var apiKey = configuration["Cloudinary:ApiKey"];
            var apiSecret = configuration["Cloudinary:ApiSecret"];

            if (!string.IsNullOrWhiteSpace(cloudName) &&
                !string.IsNullOrWhiteSpace(apiKey) &&
                !string.IsNullOrWhiteSpace(apiSecret))
            {
                var account = new Account(cloudName, apiKey, apiSecret);
                _cloudinary = new Cloudinary(account);
                _cloudinary.Api.Secure = true;
            }
        }

        public async Task<string?> UploadImageAsync(string localFilePath)
        {
            if (_cloudinary == null || !File.Exists(localFilePath))
            {
                return null;
            }

            try
            {
                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(localFilePath),
                    Folder = "products",
                    UseFilename = true,
                    UniqueFilename = true,
                    Overwrite = false
                };

                var uploadResult = await _cloudinary.UploadAsync(uploadParams);
                return uploadResult.Error == null ? uploadResult.SecureUrl?.ToString() : null;
            }
            catch
            {
                return null;
            }
        }

        public async Task<List<string>> UploadImagesAsync(List<string> localFilePaths)
        {
            var uploadedUrls = new List<string>();
            foreach (var filePath in localFilePaths)
            {
                var url = await UploadImageAsync(filePath);
                if (!string.IsNullOrWhiteSpace(url))
                {
                    uploadedUrls.Add(url);
                }
            }

            return uploadedUrls;
        }

        public async Task<string?> UploadImageFromStreamAsync(Stream imageStream, string fileName)
        {
            if (_cloudinary == null)
            {
                return null;
            }

            try
            {
                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(fileName, imageStream),
                    Folder = "products",
                    UseFilename = true,
                    UniqueFilename = true,
                    Overwrite = false
                };

                var uploadResult = await _cloudinary.UploadAsync(uploadParams);
                return uploadResult.Error == null ? uploadResult.SecureUrl?.ToString() : null;
            }
            catch
            {
                return null;
            }
        }
    }
}
