using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading.Tasks;

namespace WemodUI.Services // Adjust namespace if yours is different!
{
    public static class MemReader
    {
        // PInvoke signature for ReadProcessMemory
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool ReadProcessMemory(
            IntPtr hProcess,
            int lpBaseAddress,
            byte[] lpBuffer,
            int dwSize,
            out int lpNumberOfBytesRead);

        // --- Primary Async Reader (Handles one address) ---
        public static async Task<int> ReadInt32Async(string processName, int address)
        {
            try
            {
                var pid = Process.GetProcessesByName(processName).FirstOrDefault()?.Id;
                if (pid == 0) throw new InvalidOperationException($"Process '{processName}' not found.");

                using var hProcess = Process.OpenProcess(pid);
                var buffer = new byte[4];
                int bytesRead = 0;
                
                await Task.Run(() =>
                    ReadProcessMemory(hProcess.Handle, address, buffer, 4, out bytesRead));

                if (bytesRead != 4) throw new Exception($"Failed to read full 32-bit value ({bytesRead} bytes read).");
                
                return BitConverter.ToInt32(buffer, 0);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error reading memory for {processName} at address {address}: {ex.Message}");
                return -1; // Return error code/sentinel value
            }
        }

        // --- NEW: Bulk Reader (Handles an array of addresses efficiently) ---
        public static async Task<Dictionary<int, int>> ReadAllAddressesAsync(string processName, IEnumerable<MemoryAddress> addressesToRead)
        {
            var readTasks = new List<Task<KeyValuePair<int, int>>>();

            foreach (var addr in addressesToRead)
            {
                // Start the task for each address immediately
                readTasks.Add(Task.Run(async () => 
                {
                    int value = await ReadInt32Async(processName, addr.Address);
                    return new KeyValuePair<int, int>(addr.Address, value);
                }));
            }

            // Wait for ALL tasks to complete concurrently (Parallelism!)
            var results = await Task.WhenAll(readTasks);
            
            // Convert the array of KeyValuePairs into a Dictionary for easy lookup
            return new Dictionary<int, int>(results);
        }
    }
}
