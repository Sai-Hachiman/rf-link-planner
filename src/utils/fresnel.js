export function fresnelRadius(lambda_m, d1, d2) {
if (d1 + d2 === 0) return 0;
return Math.sqrt((lambda_m * d1 * d2) / (d1 + d2));
}
